import { describe, expect, test } from "vitest";
import { profileToAccountSummary } from "@/lib/auth/account-summary";

describe("profileToAccountSummary", () => {
  test("builds the display name from first name and last names", () => {
    expect(
      profileToAccountSummary({
        firstName: "Santiago",
        lastNames: "Lobo Ulloa",
        email: "slobo.coding@gmail.com",
        role: "host",
      }),
    ).toEqual({
      displayName: "Santiago Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      role: "host",
    });
  });

  test("falls back to Su cuenta when the name is empty", () => {
    expect(
      profileToAccountSummary({
        firstName: null,
        lastNames: null,
        email: null,
        role: null,
      }),
    ).toEqual({
      displayName: "Su cuenta",
      email: null,
      role: null,
    });
  });
});
