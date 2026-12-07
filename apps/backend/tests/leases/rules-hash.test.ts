import { describe, expect, test } from "vitest";
import { hashLeaseRules, type LeaseRules, RULES_TEMPLATE_VERSION } from "../../src/lib/leases/rules-hash";

const rules: LeaseRules = {
  templateVersion: RULES_TEMPLATE_VERSION,
  leaseId: "lease-1",
  hostWallet: "GHOST",
  tenantWallet: "GTENANT",
  property: { name: "Apartamento Escazú", province: "San José", canton: "Escazú", district: "San Rafael", addressLine: null },
  currency: "USDC",
  rentAmount: 4_500_000_000,
  depositAmount: 4_500_000_000,
  paymentDay: 5,
  startDate: "2027-01-01",
  endDate: "2027-12-31",
  reviewPeriodDays: 3,
  claimPeriodDays: 15,
  lateFee: { kind: "percent", basisPoints: 500 },
  lateFeeGraceDays: 3,
};

describe("hashLeaseRules", () => {
  test("returns a hex SHA-256", () => {
    expect(hashLeaseRules(rules)).toMatch(/^[0-9a-f]{64}$/);
  });

  test("returns the same hash for the same rules", () => {
    expect(hashLeaseRules({ ...rules })).toBe(hashLeaseRules(rules));
  });

  test("does not depend on the order of the fields", () => {
    const { leaseId, ...rest } = rules;

    expect(hashLeaseRules({ ...rest, leaseId })).toBe(hashLeaseRules(rules));
  });

  test("changes when a term changes", () => {
    expect(hashLeaseRules({ ...rules, rentAmount: 4_600_000_000 })).not.toBe(hashLeaseRules(rules));
  });

  test("changes when the apartment changes", () => {
    const moved = { ...rules, property: { ...rules.property, district: "San Antonio" } };

    expect(hashLeaseRules(moved)).not.toBe(hashLeaseRules(rules));
  });
});
