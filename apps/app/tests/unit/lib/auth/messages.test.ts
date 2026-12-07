import { describe, expect, test } from "vitest";
import { authErrorMessage } from "@/lib/auth/messages";

describe("authErrorMessage", () => {
  test("translates email_required into Costa Rican Spanish", () => {
    expect(authErrorMessage("email_required")).toBe("Ingrese su correo electrónico.");
  });

  test("translates unauthorized into a sign-in prompt", () => {
    expect(authErrorMessage("unauthorized")).toBe("Su sesión venció. Inicie sesión de nuevo.");
  });

  test("falls back for an unknown code", () => {
    expect(authErrorMessage("something_new")).toBe(
      "No se pudo completar la acción. Inténtelo de nuevo.",
    );
  });
});
