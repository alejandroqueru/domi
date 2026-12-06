import { describe, expect, test } from "vitest";
import { canTransition } from "../src/lease-status";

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
