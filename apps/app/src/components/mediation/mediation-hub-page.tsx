"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MediationHubScreen } from "@/components/mediation/mediation-hub-screen";
import { api } from "@/lib/api";
import {
  decideMediationRent,
  loadMediationClaims,
  loadMediationRentPayments,
  loadMediationSettlements,
  submitMediationSettlement,
} from "@/lib/mediation/mediation-actions";
import { mediationErrorMessage } from "@/lib/mediation/mediation-messages";
import type {
  MediationClaimSummary,
  MediationRentSummary,
  MediationSettlementSummary,
} from "@/lib/mediation/mediation-types";

type MediationHubPageProps = {
  claims: MediationClaimSummary[];
  rents: MediationRentSummary[];
  settlements: MediationSettlementSummary[];
};

export function MediationHubPage({
  claims: initialClaims,
  rents: initialRents,
  settlements: initialSettlements,
}: MediationHubPageProps) {
  const router = useRouter();
  const [claims, setClaims] = useState(initialClaims);
  const [rents, setRents] = useState(initialRents);
  const [settlements, setSettlements] = useState(initialSettlements);
  const [busyLeaseId, setBusyLeaseId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const [nextClaims, nextRents, nextSettlements] = await Promise.all([
      loadMediationClaims(api),
      loadMediationRentPayments(api),
      loadMediationSettlements(api),
    ]);

    if (
      nextClaims === "unauthorized" ||
      nextRents === "unauthorized" ||
      nextSettlements === "unauthorized"
    ) {
      router.push("/iniciar-sesion?next=/mediacion");
      return;
    }

    if (
      nextClaims !== "forbidden" &&
      nextRents !== "forbidden" &&
      nextSettlements !== "forbidden"
    ) {
      setClaims(nextClaims);
      setRents(nextRents);
      setSettlements(nextSettlements);
    }
  }

  async function handleDecideRent(
    leaseId: string,
    month: string,
    confirmed: boolean,
    summary: string,
  ) {
    setBusyLeaseId(leaseId);
    setError(null);

    try {
      const result = await decideMediationRent(api, leaseId, month, { confirmed, summary });

      if (result.status !== "ok") {
        setError(mediationErrorMessage(result.code));
        setBusyLeaseId(null);
        return;
      }

      await refresh();
      setBusyLeaseId(null);
    } catch (caught) {
      setError(mediationErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusyLeaseId(null);
    }
  }

  async function handleSubmitSettlement(leaseId: string) {
    setBusyLeaseId(leaseId);
    setError(null);

    try {
      const result = await submitMediationSettlement(api, leaseId);

      if (result.status !== "ok") {
        setError(mediationErrorMessage(result.code));
        setBusyLeaseId(null);
        return;
      }

      await refresh();
      setBusyLeaseId(null);
    } catch (caught) {
      setError(mediationErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusyLeaseId(null);
    }
  }

  return (
    <MediationHubScreen
      claims={claims}
      rents={rents}
      settlements={settlements}
      busyLeaseId={busyLeaseId}
      error={error}
      onDecideRent={handleDecideRent}
      onSubmitSettlement={handleSubmitSettlement}
    />
  );
}
