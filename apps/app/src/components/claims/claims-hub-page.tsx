"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ClaimsHubScreen } from "@/components/claims/claims-hub-screen";
import { api } from "@/lib/api";
import {
  loadClaim,
  openLateFeeClaim,
  openRepairClaim,
  openReportClaim,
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

type ClaimSummary = Omit<ClaimView, "evidence"> & { evidence?: ClaimView["evidence"] };

export function ClaimsHubPage({ lease, inventory, lateMonths }: ClaimsHubPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [claims, setClaims] = useState<ClaimView[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initialMode = searchParams.get("nuevo") === "reporte" ? "report" : "list";

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      const listedResponse = await api.leases[":id"].claims.$get({ param: { id: lease.id } });
      const remembered = readRememberedClaims(lease.id);
      const fromApi: ClaimView[] = listedResponse.ok
        ? ((await listedResponse.json()) as ClaimSummary[]).map((claim) => ({
            ...claim,
            evidence: claim.evidence ?? [],
          }))
        : [];

      const next = new Map<string, ClaimView>();

      for (const claim of fromApi) {
        next.set(claim.id, claim);
      }

      for (const entry of remembered) {
        const fresh = await loadClaim(api, entry.id);

        if (fresh === "unauthorized" || fresh === "not_found") {
          continue;
        }

        rememberLeaseClaim(lease.id, fresh);
        next.set(fresh.id, fresh);
      }

      if (!cancelled) {
        setClaims([...next.values()]);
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

  async function handleOpenReport(input: { description: string; files: File[] }) {
    setBusy(true);
    setError(null);

    try {
      const result = await openReportClaim(api, lease.id, input);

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
      initialMode={initialMode}
      onOpenRepair={handleOpenRepair}
      onOpenLateFee={handleOpenLateFee}
      onOpenReport={handleOpenReport}
    />
  );
}
