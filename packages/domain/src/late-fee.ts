import { isPositiveAmount } from "./amounts";
import { type Check, failed, passed } from "./check";
import type { RentMonthStatus } from "./rent";

const BASIS_POINTS_PER_UNIT = 10_000;
const LATE_STATUSES: readonly RentMonthStatus[] = ["pagada_con_atraso", "vencida"];

export type LateFeeRule = { kind: "fixed"; amount: number } | { kind: "percent"; basisPoints: number };

export type FineRejection = "no_clause" | "invalid_amount" | "exceeds_agreed";

function agreedFee(rule: LateFeeRule, rent: number): number {
  if (rule.kind === "fixed") {
    return rule.amount;
  }

  return Math.floor((rent * rule.basisPoints) / BASIS_POINTS_PER_UNIT);
}

export function lateFee(rule: LateFeeRule | null, rent: number, status: RentMonthStatus): number {
  if (!rule || !LATE_STATUSES.includes(status)) {
    return 0;
  }

  return agreedFee(rule, rent);
}

export function checkFineClaim(rule: LateFeeRule | null, rent: number, requested: number): Check<FineRejection> {
  if (!rule) {
    return failed("no_clause");
  }

  if (!isPositiveAmount(requested)) {
    return failed("invalid_amount");
  }

  if (requested > agreedFee(rule, rent)) {
    return failed("exceeds_agreed");
  }

  return passed;
}
