import { describe, expect, test } from "vitest";
import { checkoutTotalsFor, demoLeaseText } from "@/lib/demo/checkout";
import { findDemoProperty } from "@/lib/demo/properties";

describe("checkoutTotalsFor", () => {
  test("sums first month and deposit for signing", () => {
    const property = findDemoProperty("casa-los-laureles");

    expect(checkoutTotalsFor(property!)).toEqual({
      firstMonthDollars: 1850,
      depositDollars: 1850,
      totalDollars: 3700,
      totalColones: 1_887_000,
    });
  });
});

describe("demoLeaseText", () => {
  test("includes the property name and Domi deposit rules", () => {
    const property = findDemoProperty("casa-los-laureles");
    const text = demoLeaseText(property!);

    expect(text).toContain("Casa Los Laureles");
    expect(text).toContain("protegido por Domi");
  });
});
