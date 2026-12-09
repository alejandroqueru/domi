import { claimTypeLabel } from "@/lib/claims/claim-labels";
import { shortenReference } from "@/lib/leases/tenant-ledger";
import type { LeaseView, TenantHomeClaim, TenantLedgerEntry } from "@/lib/leases/types";
import { minorUnitsToDollars } from "@/lib/money/units";

const ACCEPTED_DEDUCTION_STATUSES = new Set([
  "descuento_deposito",
  "pagado_pendiente_confirmacion",
  "resuelto",
  "aceptado",
]);

const PENDING_AGREEMENT_STATUSES = new Set([
  "abierto",
  "disputado",
  "en_mediacion",
  "pendiente_pago",
]);

type EscrowInput = {
  lease: LeaseView;
  claims: TenantHomeClaim[];
};

export function isAcceptedDepositDeduction(claim: TenantHomeClaim): boolean {
  return claim.amount > 0 && ACCEPTED_DEDUCTION_STATUSES.has(claim.status);
}

export function isPendingDepositAgreement(claim: TenantHomeClaim): boolean {
  return claim.amount > 0 && PENDING_AGREEMENT_STATUSES.has(claim.status);
}

export function buildEscrowLiquidation(input: EscrowInput): TenantLedgerEntry[] {
  const rows: TenantLedgerEntry[] = [];

  if (input.lease.chainAgreedAt && input.lease.depositAmount > 0) {
    rows.push({
      id: `deposit-${input.lease.id}`,
      dateLabel: input.lease.startDate,
      concept: "Depósito inicial de garantía",
      reference: shortenReference(input.lease.id),
      amountDollars: minorUnitsToDollars(input.lease.depositAmount),
      isDeduction: false,
    });
  }

  for (const claim of input.claims) {
    if (!isAcceptedDepositDeduction(claim)) {
      continue;
    }

    rows.push({
      id: `claim-${claim.id}`,
      dateLabel: input.lease.startDate,
      concept: claimTypeLabel(claim.type),
      reference: shortenReference(claim.id),
      amountDollars: -minorUnitsToDollars(claim.amount),
      isDeduction: true,
    });
  }

  return rows;
}

export function remainingEscrowDollars(input: EscrowInput): number {
  const initial = minorUnitsToDollars(input.lease.depositAmount);
  const deducted = input.claims
    .filter(isAcceptedDepositDeduction)
    .reduce((sum, claim) => sum + minorUnitsToDollars(claim.amount), 0);

  return Math.max(0, initial - deducted);
}

export function escrowRemainingRatio(remainingDollars: number, initialDollars: number): number {
  if (initialDollars <= 0) {
    return 0;
  }

  return Math.min(1, Math.max(0, remainingDollars / initialDollars));
}

export function pendingDepositAgreements(claims: TenantHomeClaim[]): TenantHomeClaim[] {
  return claims.filter(isPendingDepositAgreement);
}
