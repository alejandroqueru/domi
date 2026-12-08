import { describe, expect, test } from "vitest";
import { formalizationPhase } from "@/lib/leases/formalization";
import { stepsForPhase } from "@/lib/leases/formalization-steps";
import type { FormalizationLease } from "@/lib/leases/formalization-types";

const base: FormalizationLease = {
  id: "lease-1",
  role: "tenant",
  status: "invitado",
  currency: "USDC",
  rentAmount: 18_500_000_000,
  depositAmount: 18_500_000_000,
  paymentDay: 1,
  startDate: "2027-02-01",
  endDate: "2030-01-31",
  rulesHash: null,
  rulesAcceptedAt: null,
  chainProposedAt: null,
  chainAgreedAt: null,
  hostWallet: "GHOST",
  tenantWallet: "GTENANT",
  property: {
    id: "prop-1",
    name: "Casa Los Laureles",
    province: "San José",
    canton: "Escazú",
    district: "San Rafael",
    addressLine: null,
    photos: [],
  },
};

describe("formalizationPhase", () => {
  test("starts tenants on rules before acceptance", () => {
    expect(formalizationPhase(base)).toBe("rules");
  });

  test("sends hosts to propose after rules are accepted", () => {
    expect(
      formalizationPhase({
        ...base,
        role: "host",
        status: "aceptado",
        rulesAcceptedAt: "2026-12-01T00:00:00.000Z",
      }),
    ).toBe("propose");
  });

  test("asks tenants to sign once the host proposed", () => {
    expect(
      formalizationPhase({
        ...base,
        status: "aceptado",
        rulesAcceptedAt: "2026-12-01T00:00:00.000Z",
        chainProposedAt: "2026-12-02T00:00:00.000Z",
      }),
    ).toBe("sign");
  });

  test("keeps hosts waiting after they proposed", () => {
    expect(
      formalizationPhase({
        ...base,
        role: "host",
        status: "aceptado",
        rulesAcceptedAt: "2026-12-01T00:00:00.000Z",
        chainProposedAt: "2026-12-02T00:00:00.000Z",
      }),
    ).toBe("waiting_signature");
  });
});

describe("stepsForPhase", () => {
  test("marks rules as current before they are accepted", () => {
    expect(stepsForPhase("rules").map((step) => step.state)).toEqual([
      "current",
      "pending",
      "pending",
      "blocked",
    ]);
  });

  test("marks proposal complete when the tenant is signing", () => {
    expect(stepsForPhase("sign").map((step) => [step.label, step.state])).toEqual([
      ["Reglas", "complete"],
      ["Propuesta", "complete"],
      ["Aceptación", "current"],
      ["Depósito", "blocked"],
    ]);
  });
});
