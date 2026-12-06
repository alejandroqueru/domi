import { describe, expect, test } from "vitest";
import { checkLeaseTerms, type LeaseTerms } from "../src/lease-terms";

const terms: LeaseTerms = {
  rentAmount: 4_500_000_000,
  depositAmount: 4_500_000_000,
  paymentDay: 5,
  startDate: "2027-01-01",
  endDate: "2027-12-31",
  reviewPeriodDays: 3,
  claimPeriodDays: 15,
  lateFee: null,
  lateFeeGraceDays: 0,
};

describe("checkLeaseTerms", () => {
  test("accepts complete terms without a late fee", () => {
    expect(checkLeaseTerms(terms)).toEqual({ ok: true });
  });

  test("accepts a fixed late fee with grace days", () => {
    const withFee = { ...terms, lateFee: { kind: "fixed" as const, amount: 100_000_000 }, lateFeeGraceDays: 3 };

    expect(checkLeaseTerms(withFee)).toEqual({ ok: true });
  });

  test("rejects a rent that is not a positive integer", () => {
    expect(checkLeaseTerms({ ...terms, rentAmount: 0 })).toEqual({ ok: false, reason: "invalid_rent" });
  });

  test("rejects a deposit that is not a positive integer", () => {
    expect(checkLeaseTerms({ ...terms, depositAmount: 1.5 })).toEqual({ ok: false, reason: "invalid_deposit" });
  });

  test("rejects a payment day outside the month", () => {
    expect(checkLeaseTerms({ ...terms, paymentDay: 32 })).toEqual({ ok: false, reason: "invalid_payment_day" });
  });

  test("rejects an end date that is not after the start date", () => {
    expect(checkLeaseTerms({ ...terms, endDate: "2027-01-01" })).toEqual({ ok: false, reason: "invalid_dates" });
  });

  test("rejects a review period shorter than one day", () => {
    expect(checkLeaseTerms({ ...terms, reviewPeriodDays: 0 })).toEqual({ ok: false, reason: "invalid_periods" });
  });

  test("rejects a claim period shorter than one day", () => {
    expect(checkLeaseTerms({ ...terms, claimPeriodDays: 0 })).toEqual({ ok: false, reason: "invalid_periods" });
  });

  test("rejects a late fee of zero", () => {
    const zeroFee = { ...terms, lateFee: { kind: "fixed" as const, amount: 0 } };

    expect(checkLeaseTerms(zeroFee)).toEqual({ ok: false, reason: "invalid_late_fee" });
  });

  test("rejects a percent late fee above 100%", () => {
    const tooHigh = { ...terms, lateFee: { kind: "percent" as const, basisPoints: 10_001 } };

    expect(checkLeaseTerms(tooHigh)).toEqual({ ok: false, reason: "invalid_late_fee" });
  });

  test("rejects negative grace days", () => {
    expect(checkLeaseTerms({ ...terms, lateFeeGraceDays: -1 })).toEqual({ ok: false, reason: "invalid_grace_days" });
  });

  test("rejects grace days when there is no late fee", () => {
    expect(checkLeaseTerms({ ...terms, lateFeeGraceDays: 2 })).toEqual({ ok: false, reason: "invalid_grace_days" });
  });
});
