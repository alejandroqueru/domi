import type { DomiClient } from "@domi/backend/client";
import type { LeaseSummary, LeaseView, TenantHomeClaim } from "@/lib/leases/types";

export type DepositEscrowHome = {
  lease: LeaseView;
  claims: TenantHomeClaim[];
};

async function loadLeaseClaims(
  api: DomiClient,
  leaseId: string,
): Promise<DepositEscrowHome | "unauthorized" | null> {
  const leaseResponse = await api.leases[":id"].$get({ param: { id: leaseId } });

  if (leaseResponse.status === 401) {
    return "unauthorized";
  }

  if (!leaseResponse.ok) {
    throw new Error("lease_unavailable");
  }

  const lease = (await leaseResponse.json()) as LeaseView;
  const claimsResponse = await api.leases[":id"].claims.$get({ param: { id: leaseId } });

  if (claimsResponse.status === 401) {
    return "unauthorized";
  }

  const claims = claimsResponse.ok
    ? ((await claimsResponse.json()) as TenantHomeClaim[])
    : [];

  return { lease, claims };
}

export async function loadDepositEscrowHome(
  api: DomiClient,
): Promise<DepositEscrowHome | null | "unauthorized"> {
  const leasesResponse = await api.leases.$get();

  if (leasesResponse.status === 401) {
    return "unauthorized";
  }

  if (!leasesResponse.ok) {
    throw new Error("leases_unavailable");
  }

  const { asTenant, asHost } = (await leasesResponse.json()) as {
    asTenant: LeaseSummary[];
    asHost: LeaseSummary[];
  };
  const summary = asTenant[0] ?? asHost[0];

  if (!summary) {
    return null;
  }

  return loadLeaseClaims(api, summary.id);
}
