import { describe, expect, test } from "vitest";
import { mediationErrorMessage } from "@/lib/mediation/mediation-messages";

describe("mediationErrorMessage", () => {
  test("translates only_mediator", () => {
    expect(mediationErrorMessage("only_mediator")).toBe(
      "Solo la cuenta de mediación de Fidu puede usar este panel.",
    );
  });

  test("translates not awaiting mediation", () => {
    expect(mediationErrorMessage("not_awaiting_mediation")).toBe(
      "Este caso ya no espera una decisión de mediación.",
    );
  });

  test("falls back for an unknown code", () => {
    expect(mediationErrorMessage("something_new")).toBe(
      "No se pudo completar la mediación. Inténtelo de nuevo.",
    );
  });
});
