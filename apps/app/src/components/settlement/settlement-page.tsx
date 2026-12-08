"use client";

import { useState } from "react";
import { SettlementScreen } from "@/components/settlement/settlement-screen";
import { api } from "@/lib/api";
import {
  requestSettlementMediation,
  signSettlement,
  startSettlement,
} from "@/lib/settlement/settlement-actions";
import { settlementErrorMessage } from "@/lib/settlement/settlement-messages";
import type { SettlementLease, SettlementView } from "@/lib/settlement/settlement-types";

type SettlementPageProps = {
  lease: SettlementLease;
  initialSettlement: SettlementView | null;
};

export function SettlementPage({ lease: initialLease, initialSettlement }: SettlementPageProps) {
  const [lease, setLease] = useState(initialLease);
  const [settlement, setSettlement] = useState(initialSettlement);
  const [refunded, setRefunded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setBusy(true);
    setError(null);

    try {
      const result = await startSettlement(api, lease.id);

      if (result.status !== "ok") {
        setError(settlementErrorMessage(result.code));
        setBusy(false);
        return;
      }

      if (result.closing.kind === "refund") {
        setRefunded(true);
        setSettlement(null);

        if (result.closing.leaseStatus) {
          setLease({ ...lease, status: result.closing.leaseStatus });
        }
      } else {
        setSettlement(result.closing.settlement);

        if (result.closing.leaseStatus) {
          setLease({ ...lease, status: result.closing.leaseStatus });
        }
      }

      setBusy(false);
    } catch (caught) {
      setError(settlementErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleSign() {
    if (!settlement) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const result = await signSettlement(api, lease.id, settlement.xdr);

      if (result.status !== "ok") {
        setError(settlementErrorMessage(result.code));
        setBusy(false);
        return;
      }

      setSettlement(result.settlement);

      if (result.leaseStatus) {
        setLease({ ...lease, status: result.leaseStatus });
      }

      setBusy(false);
    } catch (caught) {
      setError(settlementErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleMediation() {
    setBusy(true);
    setError(null);

    try {
      const result = await requestSettlementMediation(api, lease.id);

      if (result.status !== "ok") {
        setError(settlementErrorMessage(result.code));
        setBusy(false);
        return;
      }

      setSettlement(result.settlement);
      setBusy(false);
    } catch (caught) {
      setError(settlementErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  return (
    <SettlementScreen
      lease={lease}
      settlement={settlement}
      refunded={refunded || lease.status === "liberado"}
      busy={busy}
      error={error}
      now={new Date()}
      onStart={handleStart}
      onSign={handleSign}
      onRequestMediation={handleMediation}
    />
  );
}
