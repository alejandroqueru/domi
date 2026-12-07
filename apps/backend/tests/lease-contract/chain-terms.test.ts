import { describe, expect, test } from "vitest";
import { type ChainLease, chainLeaseTerms, leaseIdBytes } from "../../src/lib/lease-contract/chain-terms";

const lease: ChainLease = {
  hostWallet: "GHOST",
  tenantWallet: "GTENANT",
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
  rulesHash: "ab".repeat(32),
};

describe("chainLeaseTerms", () => {
  test("translates the lease into the contract terms", () => {
    expect(chainLeaseTerms(lease)).toEqual({
      landlord: "GHOST",
      tenant: "GTENANT",
      currency: { tag: "Usdc", values: undefined },
      rent: 4_500_000_000n,
      deposit: 4_500_000_000n,
      payment_day: 5,
      first_month: 202_701,
      last_month: 202_712,
      review_days: 3,
      claim_days: 15,
      late_fee: { tag: "Percent", values: [500] },
      grace_days: 3,
      rules_hash: Buffer.from("ab".repeat(32), "hex"),
    });
  });

  test("uses the XLM currency and a fixed late fee", () => {
    const terms = chainLeaseTerms({ ...lease, currency: "XLM", lateFee: { kind: "fixed", amount: 100 } });

    expect(terms.currency).toEqual({ tag: "Xlm", values: undefined });
    expect(terms.late_fee).toEqual({ tag: "Fixed", values: [100n] });
  });

  test("leaves the late fee out when the lease has none", () => {
    expect(chainLeaseTerms({ ...lease, lateFee: null, lateFeeGraceDays: 0 }).late_fee).toEqual({ tag: "None", values: undefined });
  });

  test("needs the tenant and the accepted rules", () => {
    expect(() => chainLeaseTerms({ ...lease, tenantWallet: null })).toThrow("tenant");
    expect(() => chainLeaseTerms({ ...lease, rulesHash: null })).toThrow("rules");
  });
});

describe("leaseIdBytes", () => {
  test("turns the lease uuid into its 16 bytes", () => {
    expect(leaseIdBytes("0f8e2c4a-1b3d-4e5f-8a9b-0c1d2e3f4a5b")).toEqual(Buffer.from("0f8e2c4a1b3d4e5f8a9b0c1d2e3f4a5b", "hex"));
  });
});
