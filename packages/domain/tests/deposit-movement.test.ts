import { describe, expect, test } from "vitest";
import {
  authorizesSplit,
  canAutoRefund,
  canRefundForFailedDelivery,
  checkMediationKeys,
  checkMediationSplit,
} from "../src/deposit-movement";

describe("canAutoRefund", () => {
  const claimDeadline = new Date("2027-12-15T00:00:00Z");
  const afterDeadline = new Date("2027-12-15T00:00:00Z");

  test("refunds the tenant after the claim deadline with no claims or discounts", () => {
    expect(canAutoRefund({ claimDeadline, openClaims: 0, acceptedDiscounts: [] }, afterDeadline)).toEqual({
      ok: true,
    });
  });

  test("waits until the claim deadline", () => {
    expect(
      canAutoRefund({ claimDeadline, openClaims: 0, acceptedDiscounts: [] }, new Date("2027-12-14T23:59:59Z")),
    ).toEqual({ ok: false, reason: "before_deadline" });
  });

  test("does not refund automatically with an open claim", () => {
    expect(canAutoRefund({ claimDeadline, openClaims: 1, acceptedDiscounts: [] }, afterDeadline)).toEqual({
      ok: false,
      reason: "open_claims",
    });
  });

  test("does not refund automatically with accepted discounts", () => {
    expect(canAutoRefund({ claimDeadline, openClaims: 0, acceptedDiscounts: [30] }, afterDeadline)).toEqual({
      ok: false,
      reason: "has_discounts",
    });
  });
});

describe("canRefundForFailedDelivery", () => {
  test("refunds when the landlord accepts the delivery claim", () => {
    expect(canRefundForFailedDelivery({ landlordAccepted: true, mediatorRuledForTenant: false })).toBe(true);
  });

  test("refunds when the mediator rules for the tenant", () => {
    expect(canRefundForFailedDelivery({ landlordAccepted: false, mediatorRuledForTenant: true })).toBe(true);
  });

  test("does not refund on the tenant's claim alone", () => {
    expect(canRefundForFailedDelivery({ landlordAccepted: false, mediatorRuledForTenant: false })).toBe(false);
  });
});

describe("authorizesSplit", () => {
  test("accepts tenant and landlord signing together", () => {
    expect(authorizesSplit(["tenant", "landlord"])).toBe(true);
  });

  test("accepts the mediation key alone", () => {
    expect(authorizesSplit(["mediation"])).toBe(true);
  });

  test("rejects one party alone", () => {
    expect(authorizesSplit(["tenant"])).toBe(false);
  });

  test("rejects the same party signing twice", () => {
    expect(authorizesSplit(["landlord", "landlord"])).toBe(false);
  });

  test("rejects the worker key, even with a party", () => {
    expect(authorizesSplit(["worker", "tenant"])).toBe(false);
  });

  test("rejects the admin and sponsor keys", () => {
    expect(authorizesSplit(["admin", "sponsor"])).toBe(false);
  });
});

describe("checkMediationSplit", () => {
  const parties = { tenant: "GTENANT", landlord: "GLANDLORD" };
  const split = {
    request: { requestedBy: "landlord", evidenceHashes: ["hash-1"], reasonHash: "reason-hash" },
    distributions: [
      { address: "GTENANT", amount: 400 },
      { address: "GLANDLORD", amount: 50 },
    ],
    balance: 450,
    parties,
  } as const;

  test("accepts a split requested by a party, with evidence and a recorded reason", () => {
    expect(checkMediationSplit(split)).toEqual({ ok: true });
  });

  test("rejects a split nobody requested", () => {
    expect(checkMediationSplit({ ...split, request: { ...split.request, requestedBy: null } })).toEqual({
      ok: false,
      reason: "no_party_request",
    });
  });

  test("rejects a split without evidence", () => {
    expect(checkMediationSplit({ ...split, request: { ...split.request, evidenceHashes: [] } })).toEqual({
      ok: false,
      reason: "no_evidence",
    });
  });

  test("rejects a split without a recorded reason", () => {
    expect(checkMediationSplit({ ...split, request: { ...split.request, reasonHash: "" } })).toEqual({
      ok: false,
      reason: "no_reason",
    });
  });

  test("rejects money going to anyone but the two parties", () => {
    const distributions = [
      { address: "GTENANT", amount: 400 },
      { address: "GSOMEONE", amount: 50 },
    ];

    expect(checkMediationSplit({ ...split, distributions })).toEqual({ ok: false, reason: "outside_parties" });
  });

  test("rejects a split that does not add up to the full balance", () => {
    const distributions = [
      { address: "GTENANT", amount: 400 },
      { address: "GLANDLORD", amount: 40 },
    ];

    expect(checkMediationSplit({ ...split, distributions })).toEqual({ ok: false, reason: "not_full_balance" });
  });

  test("rejects a negative share", () => {
    const distributions = [
      { address: "GTENANT", amount: 500 },
      { address: "GLANDLORD", amount: -50 },
    ];

    expect(checkMediationSplit({ ...split, distributions })).toEqual({ ok: false, reason: "invalid_amount" });
  });
});

describe("checkMediationKeys", () => {
  const keys = { mediation: "GMEDIATION", worker: "GWORKER", admin: "GADMIN", sponsor: "GSPONSOR" };

  test("accepts a mediation key separate from the operational keys", () => {
    expect(checkMediationKeys(keys)).toEqual({ ok: true });
  });

  test.each(["worker", "admin", "sponsor"] as const)("rejects a mediation key shared with the %s key", (key) => {
    expect(checkMediationKeys({ ...keys, [key]: "GMEDIATION" })).toEqual({ ok: false, reason: "shared_key" });
  });
});
