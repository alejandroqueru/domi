"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ClaimsHubScreen } from "@/components/claims/claims-hub-screen";
import { api } from "@/lib/api";
import {
  loadClaim,
  openLateFeeClaim,
  openRepairClaim,
  readRememberedClaims,
  rememberLeaseClaim,
} from "@/lib/claims/claim-actions";
import { claimPath } from "@/lib/claims/claim-paths";

import { claimErrorMessage } from "@/lib/claims/claim-messages";
import type { ClaimLease, ClaimView } from "@/lib/claims/claim-types";
import type { InventoryItemView } from "@/lib/entry/entry-types";
import type { RentMonthSummary } from "@/lib/rent/rent-types";

type ClaimsHubPageProps = {
  lease: ClaimLease;
  inventory: InventoryItemView[];
  lateMonths: RentMonthSummary[];
};

export function ClaimsHubPage({ lease, inventory, lateMonths }: ClaimsHubPageProps) {
  const router = useRouter();
  const [claims, setClaims] = useState<ClaimView[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const remembered = readRememberedClaims(lease.id);

    async function refresh() {
      const next: ClaimView[] = [];

      for (const entry of remembered) {
        const fresh = await loadClaim(api, entry.id);

        if (fresh === "unauthorized" || fresh === "not_found") {
          continue;
        }

        rememberLeaseClaim(lease.id, fresh);
        next.push(fresh);
      }

      if (!cancelled) {
        setClaims(next);
      }
    }

    void refresh();

    return () => {
      cancelled = true;
    };
  }, [lease.id]);

  async function handleOpenRepair(input: {
    description: string;
    amount: number;
    itemId: string;
    files: File[];
    invoice: File;
  }) {
    setBusy(true);
    setError(null);

    try {
      const result = await openRepairClaim(api, lease.id, input);

      if (result.status !== "ok") {
        setError(claimErrorMessage(result.code));
        setBusy(false);
        return;
      }

      rememberLeaseClaim(lease.id, result.claim);
      setClaims((current) => [result.claim, ...current.filter((entry) => entry.id !== result.claim.id)]);
      router.push(claimPath(result.claim.id));
    } catch (caught) {
      setError(claimErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleOpenLateFee(month: string) {
    setBusy(true);
    setError(null);

    try {
      const result = await openLateFeeClaim(api, lease.id, month);

      if (result.status !== "ok") {
        setError(claimErrorMessage(result.code));
        setBusy(false);
        return;
      }

      rememberLeaseClaim(lease.id, result.claim);
      setClaims((current) => [result.claim, ...current.filter((entry) => entry.id !== result.claim.id)]);
      router.push(claimPath(result.claim.id));
    } catch (caught) {
      setError(claimErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  return (
    <ClaimsHubScreen
      lease={lease}
      inventory={inventory}
      lateMonths={lateMonths}
      claims={claims}
      busy={busy}
      error={error}
      onOpenRepair={handleOpenRepair}
      onOpenLateFee={handleOpenLateFee}
    />
  );
}
