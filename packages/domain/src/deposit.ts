import { isPositiveAmount, sum } from "./amounts";
import { type Check, failed, passed } from "./check";

export type DiscountRejection = "invalid_amount" | "exceeds_deposit";

export type Distribution = { ok: true; tenant: number; landlord: number } | { ok: false; reason: "exceeds_deposit" };

export function defaultDeposit(rent: number): number {
  return rent;
}

export function checkDiscount(
  deposit: number,
  acceptedDiscounts: readonly number[],
  newDiscount: number,
): Check<DiscountRejection> {
  if (!isPositiveAmount(newDiscount)) {
    return failed("invalid_amount");
  }

  if (sum(acceptedDiscounts) + newDiscount > deposit) {
    return failed("exceeds_deposit");
  }

  return passed;
}

export function finalDistribution(balance: number, acceptedDiscounts: readonly number[]): Distribution {
  const landlord = sum(acceptedDiscounts);

  if (landlord > balance) {
    return failed("exceeds_deposit");
  }

  return { ok: true, tenant: balance - landlord, landlord };
}
