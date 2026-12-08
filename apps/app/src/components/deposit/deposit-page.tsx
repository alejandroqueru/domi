"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DepositScreen } from "@/components/deposit/deposit-screen";
import { api } from "@/lib/api";
import { convertXlmToUsdc, fundLeaseDeposit } from "@/lib/deposit/deposit-actions";
import { depositErrorMessage } from "@/lib/deposit/deposit-messages";
import { depositPhase } from "@/lib/deposit/deposit-phase";
import {
  shouldOfferXlmConversion,
  usdcDepositShortfall,
} from "@/lib/deposit/xlm-conversion";
import { suggestedRampDollars } from "@/lib/funds/suggested-dollars";
import type { FormalizationLease } from "@/lib/leases/formalization-types";
import { loadWalletBalance } from "@/lib/wallets/balance";

type DepositPageProps = {
  lease: FormalizationLease;
  walletAddress: string;
};

export function DepositPage({ lease: initial, walletAddress }: DepositPageProps) {
  const router = useRouter();
  const [lease, setLease] = useState(initial);
  const [availableBalance, setAvailableBalance] = useState<number | null>(null);
  const [xlmBalance, setXlmBalance] = useState(0);
  const [signing, setSigning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadBalances() {
      try {
        const usdcOrXlm = await loadWalletBalance(walletAddress, lease.currency);
        const native =
          lease.currency === "USDC" ? await loadWalletBalance(walletAddress, "XLM") : 0;

        if (!cancelled) {
          setAvailableBalance(usdcOrXlm);
          setXlmBalance(native);
        }
      } catch {
        if (!cancelled) {
          setAvailableBalance(0);
          setXlmBalance(0);
          setError(depositErrorMessage("balance_unavailable"));
        }
      }
    }

    void loadBalances();

    return () => {
      cancelled = true;
    };
  }, [walletAddress, lease.currency]);

  const balance = availableBalance ?? 0;
  const shortfall = usdcDepositShortfall(lease.depositAmount, balance);
  const offerXlmConversion = shouldOfferXlmConversion({
    currency: lease.currency,
    shortfall,
    xlmBalance,
  });
  const phase = depositPhase({
    status: lease.status,
    depositAmount: lease.depositAmount,
    availableBalance: balance,
    signing,
  });

  async function refreshLease() {
    const response = await api.leases[":id"].$get({ param: { id: lease.id } });

    if (response.ok) {
      setLease((await response.json()) as FormalizationLease);
    }
  }

  async function refreshBalances() {
    const usdcOrXlm = await loadWalletBalance(walletAddress, lease.currency);
    const native = lease.currency === "USDC" ? await loadWalletBalance(walletAddress, "XLM") : 0;

    setAvailableBalance(usdcOrXlm);
    setXlmBalance(native);
  }

  async function handleConfirmPay() {
    setBusy(true);
    setError(null);

    try {
      const result = await fundLeaseDeposit(api, lease.id);

      if (result.status !== "ok") {
        setError(depositErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refreshLease();
      setSigning(false);
      setBusy(false);
    } catch (caught) {
      setError(depositErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleBuyFunds() {
    const dollars = suggestedRampDollars(shortfall || lease.depositAmount);

    router.push(`/fondos?leaseId=${lease.id}&monto=${dollars}`);
  }

  async function handleConvertXlm() {
    setBusy(true);
    setError(null);

    try {
      const result = await convertXlmToUsdc(api, lease.id, shortfall || lease.depositAmount);

      if (result.status !== "ok") {
        setError(depositErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refreshBalances();
      setBusy(false);
    } catch (caught) {
      setError(depositErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  if (availableBalance === null) {
    return (
      <DepositScreen
        lease={lease}
        phase="ready"
        availableBalance={0}
        offerXlmConversion={false}
        busy
        error={null}
        onStartPay={() => undefined}
        onConfirmPay={async () => undefined}
        onBuyFunds={async () => undefined}
        onConvertXlm={async () => undefined}
        onBackFromSigning={() => undefined}
      />
    );
  }

  return (
    <DepositScreen
      lease={lease}
      phase={phase}
      availableBalance={balance}
      offerXlmConversion={offerXlmConversion}
      busy={busy}
      error={error}
      onStartPay={() => {
        setError(null);
        setSigning(true);
      }}
      onConfirmPay={handleConfirmPay}
      onBuyFunds={handleBuyFunds}
      onConvertXlm={handleConvertXlm}
      onBackFromSigning={() => setSigning(false)}
    />
  );
}
