import { describe, expect, test } from "vitest";
import { validateCreateAccountForm } from "@/lib/auth/create-account";

describe("validateCreateAccountForm", () => {
  const valid = {
    role: "tenant" as const,
    fullName: "Mateo Vargas",
    documentNumber: "1-1642-0891",
    email: "mateo@fidu.cr",
  };

  test("accepts a complete tenant form", () => {
    expect(validateCreateAccountForm(valid)).toEqual({});
  });

  test("requires a role", () => {
    expect(validateCreateAccountForm({ ...valid, role: null }).role).toBe("role_required");
  });

  test("requires a full name", () => {
    expect(validateCreateAccountForm({ ...valid, fullName: "  " }).fullName).toBe("full_name_required");
  });

  test("requires an identity document number", () => {
    expect(validateCreateAccountForm({ ...valid, documentNumber: "" }).documentNumber).toBe(
      "document_required",
    );
  });

  test("rejects an invalid email", () => {
    expect(validateCreateAccountForm({ ...valid, email: "sin-arroba" }).email).toBe("email_invalid");
  });
});
