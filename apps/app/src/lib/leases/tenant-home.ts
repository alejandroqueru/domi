import type { DomiClient } from "@domi/backend/client";
import type { LeaseSummary, LeaseView, RentMonthView, TenantHomeView } from "@/lib/leases/types";

function pickNextRent(months: RentMonthView[]): RentMonthView | null {
  const open = months.find(
    (month) => month.status === "pendiente" || month.status === "vencida" || month.status === "pendiente_confirmacion",
  );

  return open ?? null;
}

export async function loadTenantHome(api: DomiClient): Promise<TenantHomeView | null | "unauthorized"> {
  const leasesResponse = await api.leases.$get();

  if (leasesResponse.status === 401) {
    return "unauthorized";
  }

  if (!leasesResponse.ok) {
    throw new Error("leases_unavailable");
  }

  const { asTenant } = (await leasesResponse.json()) as { asTenant: LeaseSummary[] };
  const summary = asTenant[0];

  if (!summary) {
    return null;
  }

  const leaseResponse = await api.leases[":id"].$get({ param: { id: summary.id } });

  if (leaseResponse.status === 401) {
    return "unauthorized";
  }

  if (!leaseResponse.ok) {
    throw new Error("lease_unavailable");
  }

  const lease = (await leaseResponse.json()) as LeaseView;
  const rentResponse = await api.leases[":id"].rent.$get({ param: { id: summary.id } });

  const months = rentResponse.ok ? ((await rentResponse.json()) as RentMonthView[]) : [];

  return {
    lease,
    nextRent: pickNextRent(months),
  };
}
