import { failed } from "./check";
import { addPeriods, hasPassed, type TimeScale } from "./deadlines";
import { finalDistribution } from "./deposit";

export const SETTLEMENT_SIGNING_PERIOD = 7;

export type SettlementState = {
  deposit: number;
  claimDeadline: Date;
  openClaims: number;
  acceptedDiscounts: readonly number[];
};

export type SettlementPlan =
  | { ok: true; kind: "refund" }
  | { ok: true; kind: "split"; tenant: number; landlord: number }
  | { ok: false; reason: "before_deadline" | "open_claims" | "exceeds_deposit" };

export function planSettlement(state: SettlementState, now: Date): SettlementPlan {
  if (!hasPassed(state.claimDeadline, now)) {
    return failed("before_deadline");
  }

  if (state.openClaims > 0) {
    return failed("open_claims");
  }

  if (state.acceptedDiscounts.length === 0) {
    return { ok: true, kind: "refund" };
  }

  const distribution = finalDistribution(state.deposit, state.acceptedDiscounts);

  if (!distribution.ok) {
    return distribution;
  }

  return { ok: true, kind: "split", tenant: distribution.tenant, landlord: distribution.landlord };
}

export function leaseEnd(endDate: string): Date {
  return addPeriods(new Date(`${endDate}T00:00:00Z`), 1, "days");
}

export function claimDeadline(endDate: string, claimPeriodDays: number, scale: TimeScale): Date {
  return addPeriods(leaseEnd(endDate), claimPeriodDays, scale);
}

export function settlementSigningDeadline(start: Date, scale: TimeScale): Date {
  return addPeriods(start, SETTLEMENT_SIGNING_PERIOD, scale);
}
