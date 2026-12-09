import { describe, expect, test } from "vitest";
import {
  checkDamageCharge,
  checkDeliveryClaim,
  checkExitClaimWindow,
  checkLeaseClaimWindow,
  checkMaintenanceReport,
  claimResponder,
  isEscalatedToPlatform,
} from "../src/claims";

describe("checkDeliveryClaim", () => {
  const reviewDeadline = new Date("2026-12-04T12:00:00Z");

  test("accepts a tenant claim within the review period", () => {
    expect(checkDeliveryClaim("tenant", reviewDeadline, new Date("2026-12-03T12:00:00Z"))).toEqual({ ok: true });
  });

  test("rejects a claim after the review period", () => {
    expect(checkDeliveryClaim("tenant", reviewDeadline, reviewDeadline)).toEqual({
      ok: false,
      reason: "outside_review_period",
    });
  });

  test("rejects a delivery claim opened by the host", () => {
    expect(checkDeliveryClaim("host", reviewDeadline, new Date("2026-12-03T12:00:00Z"))).toEqual({
      ok: false,
      reason: "only_tenant",
    });
  });
});

describe("checkExitClaimWindow", () => {
  const leaseEnd = new Date("2027-11-30T00:00:00Z");
  const claimDeadline = new Date("2027-12-15T00:00:00Z");

  test("accepts a claim between the end of the lease and the claim deadline", () => {
    expect(checkExitClaimWindow(leaseEnd, claimDeadline, new Date("2027-12-01T00:00:00Z"))).toEqual({ ok: true });
  });

  test("rejects a claim before the lease ends", () => {
    expect(checkExitClaimWindow(leaseEnd, claimDeadline, new Date("2027-11-29T00:00:00Z"))).toEqual({
      ok: false,
      reason: "outside_claim_window",
    });
  });

  test("rejects a claim after the claim deadline", () => {
    expect(checkExitClaimWindow(leaseEnd, claimDeadline, claimDeadline)).toEqual({
      ok: false,
      reason: "outside_claim_window",
    });
  });
});

describe("checkDamageCharge", () => {
  const charge = {
    amount: 50_000_000,
    citedEntryItem: { space: "cocina", isAnnex: false },
    hasInvoiceOrQuote: true,
  };

  test("accepts a charge that cites the entry inventory and has an invoice", () => {
    expect(checkDamageCharge(charge)).toEqual({ ok: true });
  });

  test("rejects a charge that does not cite the entry inventory", () => {
    expect(checkDamageCharge({ ...charge, citedEntryItem: null })).toEqual({
      ok: false,
      reason: "no_entry_reference",
    });
  });

  test("rejects a charge for damage already noted at entry", () => {
    expect(checkDamageCharge({ ...charge, citedEntryItem: { space: "cocina", isAnnex: true } })).toEqual({
      ok: false,
      reason: "preexisting_damage",
    });
  });

  test("rejects a charge without an invoice or quote", () => {
    expect(checkDamageCharge({ ...charge, hasInvoiceOrQuote: false })).toEqual({
      ok: false,
      reason: "missing_invoice",
    });
  });

  test("rejects a zero amount", () => {
    expect(checkDamageCharge({ ...charge, amount: 0 })).toEqual({ ok: false, reason: "invalid_amount" });
  });
});

describe("isEscalatedToPlatform", () => {
  const openedAt = new Date("2026-12-01T12:00:00Z");

  test("is false within 7 days without a response", () => {
    expect(isEscalatedToPlatform(openedAt, null, new Date("2026-12-08T11:59:59Z"))).toBe(false);
  });

  test("is true after 7 days without a response", () => {
    expect(isEscalatedToPlatform(openedAt, null, new Date("2026-12-08T12:00:00Z"))).toBe(true);
  });

  test("is false when the other party responded", () => {
    expect(isEscalatedToPlatform(openedAt, new Date("2026-12-02T12:00:00Z"), new Date("2026-12-20T00:00:00Z"))).toBe(
      false,
    );
  });

  test("counts minutes in test mode", () => {
    expect(isEscalatedToPlatform(openedAt, null, new Date("2026-12-01T12:07:00Z"), "minutes")).toBe(true);
  });
});

describe("checkLeaseClaimWindow", () => {
  const leaseEnd = new Date("2027-12-31T00:00:00Z");
  const claimDeadline = new Date("2028-01-15T00:00:00Z");

  test("allows claims during the lease", () => {
    expect(checkLeaseClaimWindow("activo", leaseEnd, claimDeadline, new Date("2027-06-01T00:00:00Z"))).toEqual({ ok: true });
  });

  test("allows exit claims until the claim deadline", () => {
    expect(checkLeaseClaimWindow("finalizado", leaseEnd, claimDeadline, new Date("2028-01-10T00:00:00Z"))).toEqual({ ok: true });
    expect(checkLeaseClaimWindow("en_reclamo", leaseEnd, claimDeadline, new Date("2028-01-15T00:00:00Z"))).toEqual({
      ok: false,
      reason: "outside_claim_window",
    });
  });

  test("refuses claims before the lease is active or after it closed", () => {
    expect(checkLeaseClaimWindow("depositado", leaseEnd, claimDeadline, new Date("2027-06-01T00:00:00Z"))).toEqual({
      ok: false,
      reason: "outside_claim_window",
    });
    expect(checkLeaseClaimWindow("liberado", leaseEnd, claimDeadline, new Date("2028-01-10T00:00:00Z"))).toEqual({
      ok: false,
      reason: "outside_claim_window",
    });
  });
});

describe("claimResponder", () => {
  test("the other party answers the claim", () => {
    expect(claimResponder("host")).toBe("tenant");
    expect(claimResponder("tenant")).toBe("host");
  });
});

describe("checkMaintenanceReport", () => {
  test("allows reports while the lease is active", () => {
    expect(checkMaintenanceReport("activo")).toEqual({ ok: true });
  });

  test("rejects reports when the lease is not active", () => {
    expect(checkMaintenanceReport("depositado")).toEqual({
      ok: false,
      reason: "lease_not_active",
    });
  });
});
