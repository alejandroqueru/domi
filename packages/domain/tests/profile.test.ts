import { describe, expect, test } from "vitest";
import { canChangeWallet } from "../src/profile";

describe("canChangeWallet", () => {
  test("allows a user without leases to move to another wallet", () => {
    expect(canChangeWallet([])).toBe(true);
  });

  test("allows it when every lease is a draft or closed", () => {
    expect(canChangeWallet(["borrador", "liberado", "cancelado"])).toBe(true);
  });

  test.each(["invitado", "aceptado", "depositado", "en_revision_entrada", "activo", "finalizado", "en_reclamo"] as const)(
    "rejects it while a lease is %s",
    (status) => {
      expect(canChangeWallet(["liberado", status])).toBe(false);
    },
  );
});
