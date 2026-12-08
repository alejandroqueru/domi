import { describe, expect, test } from "vitest";
import { leaseStatusLabel } from "@/lib/leases/lease-labels";

describe("leaseStatusLabel", () => {
  test("returns a readable label for known lease statuses", () => {
    expect(leaseStatusLabel("aceptado")).toBe("Aceptado");
    expect(leaseStatusLabel("activo")).toBe("Activo");
    expect(leaseStatusLabel("invitado")).toBe("Invitado");
  });

  test("marks formalization when the tenant still needs to sign", () => {
    expect(leaseStatusLabel("aceptado", { awaitingTenantSignature: true })).toBe(
      "Pendiente de firma",
    );
  });
});
