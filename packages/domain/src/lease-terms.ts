import { isNonNegativeAmount, isPositiveAmount } from "./amounts";
import { type Check, failed, passed } from "./check";
import type { LateFeeRule } from "./late-fee";

export const LEASE_CURRENCIES = ["USDC", "XLM"] as const;

export type LeaseCurrency = (typeof LEASE_CURRENCIES)[number];

export const DEFAULT_REVIEW_PERIOD_DAYS = 3;
export const DEFAULT_CLAIM_PERIOD_DAYS = 15;

const FIRST_PAYMENT_DAY = 1;
const LAST_PAYMENT_DAY = 31;
const MAX_LATE_FEE_BASIS_POINTS = 10_000;

export type LeaseTerms = {
  rentAmount: number;
  depositAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  reviewPeriodDays: number;
  claimPeriodDays: number;
  lateFee: LateFeeRule | null;
  lateFeeGraceDays: number;
};

export type LeaseTermsRejection =
  | "invalid_rent"
  | "invalid_deposit"
  | "invalid_payment_day"
  | "invalid_dates"
  | "invalid_periods"
  | "invalid_late_fee"
  | "invalid_grace_days";

function isValidLateFee(rule: LateFeeRule): boolean {
  if (rule.kind === "fixed") {
    return isPositiveAmount(rule.amount);
  }

  return isPositiveAmount(rule.basisPoints) && rule.basisPoints <= MAX_LATE_FEE_BASIS_POINTS;
}

export function checkLeaseTerms(terms: LeaseTerms): Check<LeaseTermsRejection> {
  if (!isPositiveAmount(terms.rentAmount)) {
    return failed("invalid_rent");
  }

  if (!isPositiveAmount(terms.depositAmount)) {
    return failed("invalid_deposit");
  }

  if (!Number.isInteger(terms.paymentDay) || terms.paymentDay < FIRST_PAYMENT_DAY || terms.paymentDay > LAST_PAYMENT_DAY) {
    return failed("invalid_payment_day");
  }

  if (terms.endDate <= terms.startDate) {
    return failed("invalid_dates");
  }

  if (!isPositiveAmount(terms.reviewPeriodDays) || !isPositiveAmount(terms.claimPeriodDays)) {
    return failed("invalid_periods");
  }

  if (terms.lateFee && !isValidLateFee(terms.lateFee)) {
    return failed("invalid_late_fee");
  }

  if (!isNonNegativeAmount(terms.lateFeeGraceDays) || (!terms.lateFee && terms.lateFeeGraceDays > 0)) {
    return failed("invalid_grace_days");
  }

  return passed;
}
