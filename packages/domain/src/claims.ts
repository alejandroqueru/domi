import { isPositiveAmount } from "./amounts";
import { type Check, failed, passed } from "./check";
import { addPeriods, hasPassed, type TimeScale } from "./deadlines";
import type { LeaseStatus } from "./lease-status";
import type { LeaseRole } from "./roles";

export const CLAIM_RESPONSE_PERIOD = 7;

export const CLAIM_TYPES = ["multa_atraso", "arreglo", "entrega", "reporte"] as const;

export type ClaimType = (typeof CLAIM_TYPES)[number];

export type EntryItemReference = { space: string; isAnnex: boolean };

export type DamageCharge = {
  amount: number;
  citedEntryItem: EntryItemReference | null;
  hasInvoiceOrQuote: boolean;
};

export type DamageChargeRejection = "invalid_amount" | "no_entry_reference" | "preexisting_damage" | "missing_invoice";

export function checkDeliveryClaim(
  openedBy: LeaseRole,
  reviewDeadline: Date,
  now: Date,
): Check<"only_tenant" | "outside_review_period"> {
  if (openedBy !== "tenant") {
    return failed("only_tenant");
  }

  if (hasPassed(reviewDeadline, now)) {
    return failed("outside_review_period");
  }

  return passed;
}

export function checkExitClaimWindow(leaseEnd: Date, claimDeadline: Date, now: Date): Check<"outside_claim_window"> {
  const isOpen = hasPassed(leaseEnd, now) && !hasPassed(claimDeadline, now);

  return isOpen ? passed : failed("outside_claim_window");
}

const EXIT_STATUSES: readonly LeaseStatus[] = ["finalizado", "en_reclamo"];

export function checkLeaseClaimWindow(status: LeaseStatus, leaseEnd: Date, claimDeadline: Date, now: Date): Check<"outside_claim_window"> {
  if (status === "activo") {
    return passed;
  }

  return EXIT_STATUSES.includes(status) ? checkExitClaimWindow(leaseEnd, claimDeadline, now) : failed("outside_claim_window");
}

export function claimResponder(openedBy: LeaseRole): LeaseRole {
  return openedBy === "host" ? "tenant" : "host";
}

export function checkDamageCharge(charge: DamageCharge): Check<DamageChargeRejection> {
  if (!isPositiveAmount(charge.amount)) {
    return failed("invalid_amount");
  }

  if (!charge.citedEntryItem) {
    return failed("no_entry_reference");
  }

  if (charge.citedEntryItem.isAnnex) {
    return failed("preexisting_damage");
  }

  if (!charge.hasInvoiceOrQuote) {
    return failed("missing_invoice");
  }

  return passed;
}

export function checkMaintenanceReport(status: LeaseStatus): Check<"lease_not_active"> {
  if (status !== "activo") {
    return failed("lease_not_active");
  }

  return passed;
}

export function isEscalatedToPlatform(
  openedAt: Date,
  respondedAt: Date | null,
  now: Date,
  scale: TimeScale = "days",
): boolean {
  return respondedAt === null && hasPassed(addPeriods(openedAt, CLAIM_RESPONSE_PERIOD, scale), now);
}
