import { describe, expect, test } from "vitest";
import { normalizeOtpCode } from "@/lib/auth/otp-code";

describe("normalizeOtpCode", () => {
  test("lowercases and strips spaces and hyphens from a Cavos email code", () => {
    expect(normalizeOtpCode(" CrT-zh4 c8g ")).toBe("crtzh4c8g");
  });
});
