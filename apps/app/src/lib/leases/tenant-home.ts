import type { DomiClient } from "@domi/backend/client";
import { buildTenantLedger } from "@/lib/leases/tenant-ledger";
import type {
  LeaseSummary,
  LeaseView,
  RentMonthView,
  TenantHomeClaim,
  TenantHomeView,
} from "@/lib/leases/types";

const PENDING_CLAIM_STATUSES = new Set([
  "abierto",
  "disputado",
  "en_mediacion",
  "pendiente_pago",
  "pagado_pendiente_confirmacion",
  "descuento_deposito",
]);

function pickNextRent(months: RentMonthView[]): RentMonthView | null {
  const open = months.find(
    (month) =>
      month.status === "pendiente" ||
      month.status === "vencida" ||
      month.status === "pendiente_confirmacion",
  );

  return open ?? null;
}

export function isPendingHomeClaim(status: string): boolean {
  return PENDING_CLAIM_STATUSES.has(status);
}

export function pickRentPreviewMonths(
  months: RentMonthView[],
  nextRent: RentMonthView | null,
  limit: number,
): RentMonthView[] {
  if (months.length === 0 || limit <= 0) {
    return [];
  }

  const startIndex = nextRent
    ? Math.max(
        0,
        months.findIndex((month) => month.month === nextRent.month),
      )
    : 0;

  return months.slice(startIndex, startIndex + limit);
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
  const [rentResponse, claimsResponse] = await Promise.all([
    api.leases[":id"].rent.$get({ param: { id: summary.id } }),
    api.leases[":id"].claims.$get({ param: { id: summary.id } }),
  ]);

  const months = rentResponse.ok ? ((await rentResponse.json()) as RentMonthView[]) : [];
  const claims = claimsResponse.ok ? ((await claimsResponse.json()) as TenantHomeClaim[]) : [];
  const nextRent = pickNextRent(months);
  const pendingClaims = claims.filter((claim) => isPendingHomeClaim(claim.status));

  return {
    lease,
    nextRent,
    rentPreview: pickRentPreviewMonths(months, nextRent, 4),
    ledger: buildTenantLedger({ lease, months, claims }),
    pendingClaims,
  };
}
