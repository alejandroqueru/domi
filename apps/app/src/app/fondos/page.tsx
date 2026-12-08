import { redirect } from "next/navigation";
import { FundsPage } from "@/components/funds/funds-page";
import { createServerDomiClient } from "@/lib/api/server";
import { RAMP_MIN_DOLLARS } from "@/lib/funds/suggested-dollars";

type FundsRouteProps = {
  searchParams: Promise<{ leaseId?: string; monto?: string }>;
};

export default async function FundsRoute({ searchParams }: FundsRouteProps) {
  const params = await searchParams;
  const api = await createServerDomiClient();
  const me = await api.auth.me.$get();

  if (me.status === 401 || !me.ok) {
    const query = new URLSearchParams();

    if (params.leaseId) {
      query.set("leaseId", params.leaseId);
    }

    if (params.monto) {
      query.set("monto", params.monto);
    }

    const suffix = query.toString();
    redirect(`/iniciar-sesion?next=${encodeURIComponent(`/fondos${suffix ? `?${suffix}` : ""}`)}`);
  }

  const parsed = params.monto ? Number(params.monto) : RAMP_MIN_DOLLARS;
  const initialDollars = Number.isFinite(parsed) ? parsed : RAMP_MIN_DOLLARS;

  return <FundsPage leaseId={params.leaseId ?? null} initialDollars={initialDollars} />;
}
