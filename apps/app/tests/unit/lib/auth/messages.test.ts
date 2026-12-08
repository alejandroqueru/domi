import { describe, expect, test } from "vitest";
import { authErrorMessage } from "@/lib/auth/messages";

describe("authErrorMessage", () => {
  test("translates email_required into Costa Rican Spanish", () => {
    expect(authErrorMessage("email_required")).toBe("Ingrese su correo electrónico.");
  });

  test("translates unauthorized into a sign-in prompt", () => {
    expect(authErrorMessage("unauthorized")).toBe("Su sesión venció. Inicie sesión de nuevo.");
  });

  test("translates Cavos code_rejected messages into Spanish", () => {
    expect(authErrorMessage("code_rejected")).toBe(
      "Ese código es incorrecto o ya venció. Solicite uno nuevo.",
    );
    expect(
      authErrorMessage("That code is wrong or has expired. Request a new one."),
    ).toBe("Ese código es incorrecto o ya venció. Solicite uno nuevo.");
  });

  test("falls back for an unknown code", () => {
    expect(authErrorMessage("something_new")).toBe(
      "No se pudo completar la acción. Inténtelo de nuevo.",
    );
  });
});
