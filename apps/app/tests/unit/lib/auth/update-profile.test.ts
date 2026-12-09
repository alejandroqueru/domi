import { describe, expect, test } from "vitest";
import {
  normalizeProfileFormInput,
  validateProfileForm,
} from "@/lib/auth/update-profile";

describe("validateProfileForm", () => {
  test("rejects an empty first name", () => {
    expect(
      validateProfileForm({
        firstName: "  ",
        lastNames: "Lobo",
        email: "slobo.coding@gmail.com",
        documentType: "cedula",
        documentNumber: "1-2345-6789",
      }),
    ).toEqual({ firstName: "first_name_required" });
  });

  test("rejects an invalid email", () => {
    expect(
      validateProfileForm({
        firstName: "Santiago",
        lastNames: "Lobo",
        email: "not-an-email",
        documentType: "",
        documentNumber: "",
      }),
    ).toEqual({ email: "email_invalid" });
  });

  test("rejects a document number without a document type", () => {
    expect(
      validateProfileForm({
        firstName: "Santiago",
        lastNames: "Lobo",
        email: "slobo.coding@gmail.com",
        documentType: "",
        documentNumber: "1-2345-6789",
      }),
    ).toEqual({ documentType: "document_type_required" });
  });

  test("accepts a complete profile", () => {
    expect(
      validateProfileForm({
        firstName: "Santiago",
        lastNames: "Lobo Ulloa",
        email: "slobo.coding@gmail.com",
        documentType: "cedula",
        documentNumber: "1-2345-6789",
      }),
    ).toEqual({});
  });
});

describe("normalizeProfileFormInput", () => {
  test("trims fields and normalizes the email", () => {
    expect(
      normalizeProfileFormInput({
        firstName: "  Santiago ",
        lastNames: " Lobo Ulloa ",
        email: " SLobo.Coding@gmail.com ",
        documentType: "cedula",
        documentNumber: " 1-2345-6789 ",
      }),
    ).toEqual({
      firstName: "Santiago",
      lastNames: "Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      documentType: "cedula",
      documentNumber: "1-2345-6789",
    });
  });

  test("clears the document when both type and number are empty", () => {
    expect(
      normalizeProfileFormInput({
        firstName: "Santiago",
        lastNames: "",
        email: "slobo.coding@gmail.com",
        documentType: "",
        documentNumber: "  ",
      }),
    ).toEqual({
      firstName: "Santiago",
      lastNames: null,
      email: "slobo.coding@gmail.com",
      documentType: null,
      documentNumber: null,
    });
  });
});
