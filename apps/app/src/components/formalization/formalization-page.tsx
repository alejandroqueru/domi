"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AgreementScreen } from "@/components/formalization/agreement-screen";
import { RulesScreen } from "@/components/formalization/rules-screen";
import { api } from "@/lib/api";
import {
  acceptLeaseAgreement,
  acceptLeaseRules,
  proposeLeaseAgreement,
} from "@/lib/leases/chain-actions";
import { formalizationPhase } from "@/lib/leases/formalization";
import { formalizationErrorMessage } from "@/lib/leases/formalization-messages";
import type { FormalizationLease } from "@/lib/leases/formalization-types";

type FormalizationPageProps = {
  lease: FormalizationLease;
};

export function FormalizationPage({ lease: initial }: FormalizationPageProps) {
  const router = useRouter();
  const [lease, setLease] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const phase = formalizationPhase(lease);

  async function refreshLease() {
    const response = await api.leases[":id"].$get({ param: { id: lease.id } });

    if (response.ok) {
      setLease((await response.json()) as FormalizationLease);
    }
  }

  async function handleConfirmRules() {
    setBusy(true);
    setError(null);

    const result = await acceptLeaseRules(api, lease.id);

    if (result.status !== "ok") {
      setError(formalizationErrorMessage(result.code));
      setBusy(false);
      return;
    }

    await refreshLease();
    setBusy(false);
  }

  async function handlePropose() {
    setBusy(true);
    setError(null);

    try {
      const result = await proposeLeaseAgreement(api, lease.id);

      if (result.status !== "ok") {
        setError(formalizationErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refreshLease();
      setBusy(false);
    } catch (caught) {
      setError(formalizationErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  async function handleSign() {
    setBusy(true);
    setError(null);

    try {
      const result = await acceptLeaseAgreement(api, lease.id);

      if (result.status !== "ok") {
        setError(formalizationErrorMessage(result.code));
        setBusy(false);
        return;
      }

      await refreshLease();
      setBusy(false);
      router.push(`/alquiler/${lease.id}/deposito`);
    } catch (caught) {
      setError(formalizationErrorMessage(caught instanceof Error ? caught.message : "action_failed"));
      setBusy(false);
    }
  }

  if (phase === "rules") {
    return (
      <RulesScreen lease={lease} busy={busy} error={error} onConfirm={handleConfirmRules} />
    );
  }

  return (
    <AgreementScreen
      lease={lease}
      phase={phase}
      busy={busy}
      error={error}
      onPropose={handlePropose}
      onSign={handleSign}
    />
  );
}
