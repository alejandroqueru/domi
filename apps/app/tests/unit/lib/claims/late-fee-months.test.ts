import { describe, expect, test } from "vitest";
import { lateFeeMonths } from "@/lib/claims/late-fee-months";
import type { RentMonthSummary } from "@/lib/rent/rent-types";

function month(overrides: Partial<RentMonthSummary>): RentMonthSummary {
  return {
    month: "2027-02",
    dueDate: "2027-02-05",
    amount: 10_000_000,
    currency: "USDC",
    status: "vencida",
    lateFee: 500_000,
    method: null,
    paidAt: null,
    confirmedBy: null,
    txHash: null,
    decisionRequested: false,
    lastReceiptRejected: false,
    decisionSummary: null,
    ...overrides,
  };
}

describe("lateFeeMonths", () => {
  test("keeps months with a positive late fee", () => {
    const months = [
      month({ month: "2027-01", lateFee: 0 }),
      month({ month: "2027-02", lateFee: 500_000 }),
      month({ month: "2027-03", lateFee: null }),
    ];

    expect(lateFeeMonths(months).map((entry) => entry.month)).toEqual(["2027-02"]);
  });
});
