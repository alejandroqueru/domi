"use client";

import { useState } from "react";
import { ClaimDetailScreen } from "@/components/claims/claim-detail-screen";
import { api } from "@/lib/api";
import {
  acceptClaimDiscount,
  acceptDeliveryClaim,
  confirmClaimPayment,
  disputeClaim,
  payClaimWithReceipt,
  rememberLeaseClaim,
} from "@/lib/claims/claim-actions";
import { claimErrorMessage } from "@/lib/claims/claim-messages";
import type { ClaimLease, ClaimView } from "@/lib/claims/claim-types";

type ClaimDetailPageProps = {
  lease: ClaimLease;
  claim: ClaimView;
};

export function ClaimDetailPage({ lease, claim: initial }: ClaimDetailPageProps) {
  const [claim, setClaim] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(
    action: () => Promise<{ status: "ok"; claim: ClaimView } | { status: "error"; code: string }>,
  ) {
    setBusy(true);
    setError(null);

    try {
      const result = await action();

      if (result.status !== "ok") {
        setError(claimErrorMessage(result.code));
        setBusy(false);
        return;
      }

      rememberLeaseClaim(lease.id, result.claim);
      setClaim(result.claim);
      setBusy(false);
    } catch (caught) {
      setError(claimErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  return (
    <ClaimDetailScreen
      lease={lease}
      claim={claim}
      busy={busy}
      error={error}
      onDispute={() => run(() => disputeClaim(api, claim.id))}
      onAcceptDelivery={() => run(() => acceptDeliveryClaim(api, claim.id))}
      onDiscount={() => run(() => acceptClaimDiscount(api, claim.id))}
      onPay={(file) => run(() => payClaimWithReceipt(api, claim.id, file))}
      onConfirmPayment={() => run(() => confirmClaimPayment(api, claim.id))}
    />
  );
}
