"use client";

import { useState } from "react";
import { MediationClaimScreen } from "@/components/mediation/mediation-claim-screen";
import { api } from "@/lib/api";
import {
  decideMediationClaim,
  loadMediationClaim,
  refundMediationClaim,
} from "@/lib/mediation/mediation-actions";
import { mediationErrorMessage } from "@/lib/mediation/mediation-messages";
import type { MediationClaimDetail } from "@/lib/mediation/mediation-types";

type MediationClaimPageProps = {
  detail: MediationClaimDetail;
};

export function MediationClaimPage({ detail: initial }: MediationClaimPageProps) {
  const [detail, setDetail] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const next = await loadMediationClaim(api, detail.claim.id);

    if (next !== "unauthorized" && next !== "forbidden" && next !== "not_found") {
      setDetail(next);
    }
  }

  async function handleDecide(input: { decidedFor: "tenant" | "landlord"; summary: string }) {
    setBusy(true);
    setError(null);

    try {
      const result = await decideMediationClaim(api, detail.claim.id, input);

      if (result.status !== "ok") {
        setError(mediationErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refresh();
      setBusy(false);
    } catch (caught) {
      setError(mediationErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleRefund() {
    setBusy(true);
    setError(null);

    const result = await refundMediationClaim(api, detail.claim.id);

    if (result.status !== "ok") {
      setError(mediationErrorMessage(result.code));
      setBusy(false);
      return;
    }

    await refresh();
    setBusy(false);
  }

  return (
    <MediationClaimScreen
      detail={detail}
      busy={busy}
      error={error}
      onDecide={handleDecide}
      onRefund={handleRefund}
    />
  );
}
