import { describe, expect, test } from "vitest";
import { claimDeadline, leaseEnd, planSettlement, settlementSigningDeadline } from "../src/settlement";

describe("planSettlement", () => {
  const deadline = new Date("2027-12-15T00:00:00Z");
  const now = new Date("2027-12-15T00:00:00Z");

  test("refunds the whole deposit when nothing was discounted", () => {
    expect(planSettlement({ deposit: 4500, claimDeadline: deadline, openClaims: 0, acceptedDiscounts: [] }, now)).toEqual({
      ok: true,
      kind: "refund",
    });
  });

  test("splits the deposit by the accepted discounts", () => {
    expect(planSettlement({ deposit: 4500, claimDeadline: deadline, openClaims: 0, acceptedDiscounts: [300, 200] }, now)).toEqual({
      ok: true,
      kind: "split",
      tenant: 4000,
      landlord: 500,
    });
  });

  test("waits for the claim deadline", () => {
    const before = new Date("2027-12-14T23:59:59Z");

    expect(planSettlement({ deposit: 4500, claimDeadline: deadline, openClaims: 0, acceptedDiscounts: [] }, before)).toEqual({
      ok: false,
      reason: "before_deadline",
    });
  });

  test("waits for open claims", () => {
    expect(planSettlement({ deposit: 4500, claimDeadline: deadline, openClaims: 1, acceptedDiscounts: [] }, now)).toEqual({
      ok: false,
      reason: "open_claims",
    });
  });

  test("rejects discounts above the deposit", () => {
    expect(planSettlement({ deposit: 4500, claimDeadline: deadline, openClaims: 0, acceptedDiscounts: [5000] }, now)).toEqual({
      ok: false,
      reason: "exceeds_deposit",
    });
  });
});

describe("leaseEnd", () => {
  test("ends the lease at the close of its last day", () => {
    expect(leaseEnd("2027-11-30")).toEqual(new Date("2027-12-01T00:00:00Z"));
  });
});

describe("claimDeadline", () => {
  test("counts the claim period from the end of the lease", () => {
    expect(claimDeadline("2027-11-30", 15, "days")).toEqual(new Date("2027-12-16T00:00:00Z"));
  });

  test("uses minutes in test mode", () => {
    expect(claimDeadline("2027-11-30", 15, "minutes")).toEqual(new Date("2027-12-01T00:15:00Z"));
  });
});

describe("settlementSigningDeadline", () => {
  test("gives the parties seven periods to sign", () => {
    expect(settlementSigningDeadline(new Date("2027-12-15T00:00:00Z"), "days")).toEqual(new Date("2027-12-22T00:00:00Z"));
  });
});
