"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FundsScreen } from "@/components/funds/funds-screen";
import { api } from "@/lib/api";
import { depositErrorMessage } from "@/lib/deposit/deposit-messages";
import { depositPath } from "@/lib/deposit/deposit-phase";
import { createRampOrder } from "@/lib/funds/ramp-actions";
import { RAMP_MAX_DOLLARS, RAMP_MIN_DOLLARS } from "@/lib/funds/suggested-dollars";

type FundsPageProps = {
  leaseId: string | null;
  initialDollars: number;
};

export function FundsPage({ leaseId, initialDollars }: FundsPageProps) {
  const router = useRouter();
  const [dollars, setDollars] = useState(
    Math.min(RAMP_MAX_DOLLARS, Math.max(RAMP_MIN_DOLLARS, Math.round(initialDollars))),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelHref = leaseId ? depositPath(leaseId) : "/mi-hogar";

  async function handleSubmit() {
    setBusy(true);
    setError(null);

    const result = await createRampOrder(api, {
      dollars: Math.round(dollars),
      ...(leaseId ? { leaseId } : {}),
    });

    if (result.status !== "ok") {
      setError(depositErrorMessage(result.code));
      setBusy(false);
      return;
    }

    router.push(result.widgetUrl);
  }

  return (
    <FundsScreen
      dollars={dollars}
      leaseId={leaseId}
      busy={busy}
      error={error}
      onDollarsChange={setDollars}
      onSubmit={handleSubmit}
      onCancelHref={cancelHref}
    />
  );
}
