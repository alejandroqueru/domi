"use client";

import { useEffect, useState } from "react";
import { HostMonthScreen } from "@/components/rent/host-month-screen";
import { TenantMonthScreen } from "@/components/rent/tenant-month-screen";
import { api } from "@/lib/api";
import {
  confirmRentReceipt,
  loadRentMonth,
  payRentMonth,
  requestRentDecision,
  submitRentReceipt,
} from "@/lib/rent/rent-actions";
import { rentErrorMessage } from "@/lib/rent/rent-messages";
import type { RentLease, RentMonthDetail } from "@/lib/rent/rent-types";
import { loadWalletBalance } from "@/lib/wallets/balance";

type RentMonthPageProps = {
  lease: RentLease;
  month: RentMonthDetail;
  walletAddress: string;
};

export function RentMonthPage({ lease, month: initial, walletAddress }: RentMonthPageProps) {
  const [month, setMonth] = useState(initial);
  const [availableBalance, setAvailableBalance] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (lease.role !== "tenant") {
      return;
    }

    let cancelled = false;

    async function loadBalance() {
      try {
        const balance = await loadWalletBalance(walletAddress, lease.currency);

        if (!cancelled) {
          setAvailableBalance(balance);
        }
      } catch {
        if (!cancelled) {
          setAvailableBalance(0);
          setError(rentErrorMessage("balance_unavailable"));
        }
      }
    }

    void loadBalance();

    return () => {
      cancelled = true;
    };
  }, [lease.role, lease.currency, walletAddress]);

  async function refreshMonth() {
    const next = await loadRentMonth(api, lease.id, month.month);

    if (next !== "unauthorized" && next !== "not_found") {
      setMonth(next);
    }
  }

  async function handlePay() {
    setBusy(true);
    setError(null);

    try {
      const result = await payRentMonth(api, lease.id, month.month);

      if (result.status !== "ok") {
        setError(rentErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refreshMonth();
      setBusy(false);
    } catch (caught) {
      setError(rentErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleReceipt(input: { file: File; paidAt: string }) {
    setBusy(true);
    setError(null);

    const result = await submitRentReceipt(api, lease.id, month.month, input);

    if (result.status !== "ok") {
      setError(rentErrorMessage(result.code));
      setBusy(false);
      return;
    }

    setMonth(result.month);
    setBusy(false);
  }

  async function handleConfirm() {
    setBusy(true);
    setError(null);

    try {
      const result = await confirmRentReceipt(api, lease.id, month.month);

      if (result.status !== "ok") {
        setError(rentErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refreshMonth();
      setBusy(false);
    } catch (caught) {
      setError(rentErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleRequestDecision() {
    setBusy(true);
    setError(null);

    const result = await requestRentDecision(api, lease.id, month.month);

    if (result.status !== "ok") {
      setError(rentErrorMessage(result.code));
      setBusy(false);
      return;
    }

    setMonth({ ...month, ...result.month, receipt: month.receipt });
    setBusy(false);
  }

  if (lease.role === "host") {
    return (
      <HostMonthScreen
        lease={lease}
        month={month}
        busy={busy}
        error={error}
        onConfirm={handleConfirm}
      />
    );
  }

  return (
    <TenantMonthScreen
      lease={lease}
      month={month}
      availableBalance={availableBalance}
      busy={busy}
      error={error}
      onPay={handlePay}
      onSubmitReceipt={handleReceipt}
      onRequestDecision={handleRequestDecision}
    />
  );
}
