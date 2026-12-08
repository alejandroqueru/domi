import { describe, expect, test } from "vitest";
import { settlementErrorMessage } from "@/lib/settlement/settlement-messages";

describe("settlementErrorMessage", () => {
  test("translates open claims into Costa Rican Spanish", () => {
    expect(settlementErrorMessage("open_claims")).toBe(
      "Todavía hay reclamos abiertos. Resuélvalos antes del cierre.",
    );
  });

  test("translates before deadline", () => {
    expect(settlementErrorMessage("before_deadline")).toBe(
      "Todavía no vence el plazo de reclamos para cerrar el depósito.",
    );
  });

  test("falls back for an unknown code", () => {
    expect(settlementErrorMessage("something_new")).toBe(
      "No se pudo completar el cierre. Inténtelo de nuevo.",
    );
  });
});
