import { describe, expect, test } from "vitest";
import {
  canRequestSettlementMediation,
  canSignSettlement,
  hasPartySigned,
} from "@/lib/settlement/settlement-status";
import type { SettlementView } from "@/lib/settlement/settlement-types";

function settlement(overrides: Partial<SettlementView> = {}): SettlementView {
  return {
    toTenant: 8_000_000,
    toLandlord: 2_000_000,
    xdr: "AAAA",
    expiresAt: "2027-06-01T00:00:00.000Z",
    tenantSigned: false,
    landlordSigned: false,
    mediationRequested: false,
    released: false,
    ...overrides,
  };
}

describe("hasPartySigned", () => {
  test("maps host to landlord signature and tenant to tenant signature", () => {
    expect(hasPartySigned("host", settlement({ landlordSigned: true }))).toBe(true);
    expect(hasPartySigned("tenant", settlement({ tenantSigned: true }))).toBe(true);
    expect(hasPartySigned("host", settlement({ tenantSigned: true }))).toBe(false);
  });
});

describe("canSignSettlement", () => {
  test("allows signing before expiry when the party has not signed", () => {
    expect(
      canSignSettlement("tenant", settlement(), new Date("2027-05-01T00:00:00.000Z")),
    ).toBe(true);
  });

  test("blocks signing after release, mediation, own signature or expiry", () => {
    const now = new Date("2027-05-01T00:00:00.000Z");

    expect(canSignSettlement("tenant", settlement({ released: true }), now)).toBe(false);
    expect(canSignSettlement("tenant", settlement({ mediationRequested: true }), now)).toBe(false);
    expect(canSignSettlement("tenant", settlement({ tenantSigned: true }), now)).toBe(false);
    expect(
      canSignSettlement("tenant", settlement(), new Date("2027-07-01T00:00:00.000Z")),
    ).toBe(false);
  });
});

describe("canRequestSettlementMediation", () => {
  test("allows the signer who waited past expiry for the other party", () => {
    expect(
      canRequestSettlementMediation(
        "tenant",
        settlement({ tenantSigned: true }),
        new Date("2027-07-01T00:00:00.000Z"),
      ),
    ).toBe(true);
  });

  test("blocks mediation while the window is open or without own signature", () => {
    expect(
      canRequestSettlementMediation(
        "tenant",
        settlement({ tenantSigned: true }),
        new Date("2027-05-01T00:00:00.000Z"),
      ),
    ).toBe(false);
    expect(
      canRequestSettlementMediation(
        "tenant",
        settlement(),
        new Date("2027-07-01T00:00:00.000Z"),
      ),
    ).toBe(false);
  });
});
