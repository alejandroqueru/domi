import { describe, expect, test } from "vitest";
import { normalizeEmail, validateEmail } from "@/lib/auth/email";

describe("validateEmail", () => {
  test("accepts a normal Costa Rica address", () => {
    expect(validateEmail("mateo@fidu.cr")).toBeUndefined();
  });

  test("rejects an empty address", () => {
    expect(validateEmail("")).toBe("email_required");
  });

  test("rejects whitespace-only addresses", () => {
    expect(validateEmail("   ")).toBe("email_required");
  });

  test("rejects an address without an at sign", () => {
    expect(validateEmail("mateo.fidu.cr")).toBe("email_invalid");
  });
});

describe("normalizeEmail", () => {
  test("trims and lowercases the address", () => {
    expect(normalizeEmail("  Mateo@Fidu.CR ")).toBe("mateo@fidu.cr");
  });
});
