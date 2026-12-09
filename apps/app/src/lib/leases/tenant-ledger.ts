import { claimTypeLabel } from "@/lib/claims/claim-labels";
import { minorUnitsToDollars } from "@/lib/money/units";
import type { LeaseView, RentMonthView, TenantHomeClaim, TenantLedgerEntry } from "@/lib/leases/types";

const PAID_RENT_STATUSES = new Set(["pagada_a_tiempo", "pagada_con_atraso"]);
const DEDUCTION_CLAIM_STATUSES = new Set([
  "descuento_deposito",
  "pagado_pendiente_confirmacion",
  "resuelto",
  "aceptado",
]);

type BuildTenantLedgerInput = {
  lease: LeaseView;
  months: RentMonthView[];
  claims: TenantHomeClaim[];
};

function parseInstant(value: string): Date {
  if (value.includes("T")) {
    return new Date(value);
  }

  return new Date(`${value}T12:00:00.000Z`);
}

function formatLedgerDate(value: string): string {
  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseInstant(value));
}

export function shortenReference(value: string): string {
  if (value.length <= 12) {
    return value;
  }

  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

export function buildTenantLedger(input: BuildTenantLedgerInput): TenantLedgerEntry[] {
  const entries: Array<TenantLedgerEntry & { sortAt: number }> = [];

  if (input.lease.chainAgreedAt && input.lease.depositAmount > 0) {
    entries.push({
      id: `deposit-${input.lease.id}`,
      dateLabel: formatLedgerDate(input.lease.startDate),
      concept: "Depósito inicial",
      reference: shortenReference(input.lease.id),
      amountDollars: minorUnitsToDollars(input.lease.depositAmount),
      isDeduction: false,
      sortAt: parseInstant(input.lease.startDate).getTime(),
    });
  }

  for (const month of input.months) {
    if (!PAID_RENT_STATUSES.has(month.status)) {
      continue;
    }

    const when = month.paidAt ?? month.dueDate;

    entries.push({
      id: `rent-${month.month}`,
      dateLabel: formatLedgerDate(when),
      concept: `Renta mensual · ${input.lease.property.name}`,
      reference: month.txHash ? shortenReference(month.txHash) : "Sin referencia",
      amountDollars: -minorUnitsToDollars(month.amount),
      isDeduction: false,
      sortAt: parseInstant(when).getTime(),
    });
  }

  for (const claim of input.claims) {
    if (claim.amount <= 0 || !DEDUCTION_CLAIM_STATUSES.has(claim.status)) {
      continue;
    }

    entries.push({
      id: `claim-${claim.id}`,
      dateLabel: formatLedgerDate(input.lease.startDate),
      concept: claimTypeLabel(claim.type),
      reference: shortenReference(claim.id),
      amountDollars: -minorUnitsToDollars(claim.amount),
      isDeduction: true,
      sortAt: parseInstant(input.lease.startDate).getTime() + 1,
    });
  }

  return entries
    .sort((left, right) => right.sortAt - left.sortAt)
    .map((entry) => ({
      id: entry.id,
      dateLabel: entry.dateLabel,
      concept: entry.concept,
      reference: entry.reference,
      amountDollars: entry.amountDollars,
      isDeduction: entry.isDeduction,
    }));
}
