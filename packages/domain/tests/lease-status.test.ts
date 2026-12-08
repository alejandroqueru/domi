import { describe, expect, test } from "vitest";
import { canPayRent, canTransition, isDepositSecured } from "../src/lease-status";

describe("lease status transitions", () => {
  test.each([
    ["borrador", "invitado"],
    ["invitado", "aceptado"],
    ["invitado", "cancelado"],
    ["aceptado", "depositado"],
    ["aceptado", "cancelado"],
    ["depositado", "en_revision_entrada"],
    ["en_revision_entrada", "activo"],
    ["en_revision_entrada", "cancelado"],
    ["activo", "finalizado"],
    ["finalizado", "en_reclamo"],
    ["finalizado", "liberado"],
    ["en_reclamo", "liberado"],
  ] as const)("allows %s to %s", (from, to) => {
    expect(canTransition(from, to)).toBe(true);
  });

  test.each([
    ["invitado", "activo"],
    ["aceptado", "activo"],
    ["depositado", "cancelado"],
    ["activo", "cancelado"],
    ["activo", "liberado"],
    ["liberado", "activo"],
    ["cancelado", "invitado"],
  ] as const)("rejects %s to %s", (from, to) => {
    expect(canTransition(from, to)).toBe(false);
  });
});

describe("deposit and rent readiness", () => {
  test("marks the deposit as secured once it is funded", () => {
    expect(isDepositSecured("aceptado")).toBe(false);
    expect(isDepositSecured("depositado")).toBe(true);
    expect(isDepositSecured("activo")).toBe(true);
  });

  test("allows rent payment only after the lease is active", () => {
    expect(canPayRent("depositado")).toBe(false);
    expect(canPayRent("en_revision_entrada")).toBe(false);
    expect(canPayRent("activo")).toBe(true);
    expect(canPayRent("en_reclamo")).toBe(true);
  });
});

