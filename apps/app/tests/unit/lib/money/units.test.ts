import { describe, expect, test } from "vitest";
import { dollarsToMinorUnits, minorUnitsToDollars } from "@/lib/money/units";

describe("asset amount units", () => {
  test("converts dollars to the asset smallest unit", () => {
    expect(dollarsToMinorUnits(1)).toBe(10_000_000);
    expect(dollarsToMinorUnits(1850)).toBe(18_500_000_000);
  });

  test("converts the asset smallest unit back to dollars", () => {
    expect(minorUnitsToDollars(10_000_000)).toBe(1);
    expect(minorUnitsToDollars(18_500_000_000)).toBe(1850);
  });
});
