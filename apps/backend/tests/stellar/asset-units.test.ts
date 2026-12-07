import { describe, expect, test } from "vitest";
import { toWholeUnits } from "../../src/lib/stellar/asset-units";

describe("toWholeUnits", () => {
  test("turns the smallest unit (7 decimals) into whole units", () => {
    expect(toWholeUnits(4_500_000_000)).toBe(450);
    expect(toWholeUnits(12_345_678)).toBe(1.2345678);
    expect(toWholeUnits(1)).toBe(0.0000001);
  });
});
