import { describe, expect, test } from "vitest";
import { claimErrorMessage } from "@/lib/claims/claim-messages";

describe("claimErrorMessage", () => {
  test("translates missing invoice into Costa Rican Spanish", () => {
    expect(claimErrorMessage("missing_invoice")).toBe(
      "Adjunte la factura o cotización del arreglo.",
    );
  });

  test("translates exceeds deposit", () => {
    expect(claimErrorMessage("exceeds_deposit")).toBe(
      "La suma de reclamos no puede pasar el depósito.",
    );
  });

  test("falls back for an unknown code", () => {
    expect(claimErrorMessage("something_new")).toBe(
      "No se pudo completar la acción. Inténtelo de nuevo.",
    );
  });
});
