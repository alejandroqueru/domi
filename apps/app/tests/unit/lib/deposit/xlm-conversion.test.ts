import { describe, expect, test } from "vitest";
import {
  shouldOfferXlmConversion,
  usdcDepositShortfall,
} from "@/lib/deposit/xlm-conversion";

describe("usdcDepositShortfall", () => {
  test("returns how much USDC is missing for the deposit", () => {
    expect(usdcDepositShortfall(10_000_000, 4_000_000)).toBe(6_000_000);
    expect(usdcDepositShortfall(10_000_000, 10_000_000)).toBe(0);
    expect(usdcDepositShortfall(10_000_000, 12_000_000)).toBe(0);
  });
});

describe("shouldOfferXlmConversion", () => {
  test("offers conversion only for USDC leases with a shortfall and XLM balance", () => {
    expect(
      shouldOfferXlmConversion({
        currency: "USDC",
        shortfall: 1_000_000,
        xlmBalance: 5_000_000,
      }),
    ).toBe(true);
  });

  test("hides conversion for XLM leases or when there is no shortfall or XLM", () => {
    expect(
      shouldOfferXlmConversion({
        currency: "XLM",
        shortfall: 1_000_000,
        xlmBalance: 5_000_000,
      }),
    ).toBe(false);
    expect(
      shouldOfferXlmConversion({
        currency: "USDC",
        shortfall: 0,
        xlmBalance: 5_000_000,
      }),
    ).toBe(false);
    expect(
      shouldOfferXlmConversion({
        currency: "USDC",
        shortfall: 1_000_000,
        xlmBalance: 0,
      }),
    ).toBe(false);
  });
});
