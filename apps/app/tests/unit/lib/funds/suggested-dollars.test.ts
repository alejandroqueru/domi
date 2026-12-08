import { describe, expect, test } from "vitest";
import { suggestedRampDollars } from "@/lib/funds/suggested-dollars";

describe("suggestedRampDollars", () => {
  test("rounds the shortfall up to whole dollars", () => {
    expect(suggestedRampDollars(5_500_000_000)).toBe(550);
  });

  test("never suggests less than the ramp minimum", () => {
    expect(suggestedRampDollars(50_000_000)).toBe(20);
  });

  test("never suggests more than the ramp maximum", () => {
    expect(suggestedRampDollars(30_000_000_000)).toBe(2000);
  });
});
