import { describe, expect, test } from "vitest";
import { canStartLease } from "../src/properties";

describe("canStartLease", () => {
  test("allows a lease on a property with no leases", () => {
    expect(canStartLease([])).toBe(true);
  });

  test("allows a new lease when every previous lease is closed", () => {
    expect(canStartLease(["liberado", "cancelado"])).toBe(true);
  });

  test.each(["borrador", "invitado", "aceptado", "depositado", "en_revision_entrada", "activo", "finalizado", "en_reclamo"] as const)(
    "rejects a new lease while another is %s",
    (status) => {
      expect(canStartLease(["liberado", status])).toBe(false);
    },
  );
});
