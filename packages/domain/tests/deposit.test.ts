import { describe, expect, test } from "vitest";
import { checkDiscount, defaultDeposit, finalDistribution } from "../src/deposit";

describe("defaultDeposit", () => {
  test("equals one month of rent", () => {
    expect(defaultDeposit(4_500_000_000)).toBe(4_500_000_000);
  });
});

describe("checkDiscount", () => {
  const deposit = 450;

  test("accepts a discount within the remaining deposit", () => {
    expect(checkDiscount(deposit, [30, 20], 100)).toEqual({ ok: true });
  });

  test("accepts a discount that uses exactly the remaining deposit", () => {
    expect(checkDiscount(deposit, [400], 50)).toEqual({ ok: true });
  });

  test("rejects a discount that exceeds the deposit", () => {
    expect(checkDiscount(deposit, [400], 51)).toEqual({ ok: false, reason: "exceeds_deposit" });
  });

  test("rejects a zero discount", () => {
    expect(checkDiscount(deposit, [], 0)).toEqual({ ok: false, reason: "invalid_amount" });
  });

  test("rejects a fractional amount", () => {
    expect(checkDiscount(deposit, [], 10.5)).toEqual({ ok: false, reason: "invalid_amount" });
  });
});

describe("finalDistribution", () => {
  test("gives the discounts to the landlord and the rest to the tenant", () => {
    expect(finalDistribution(450, [30, 20])).toEqual({ ok: true, tenant: 400, landlord: 50 });
  });

  test("gives everything to the tenant without discounts", () => {
    expect(finalDistribution(450, [])).toEqual({ ok: true, tenant: 450, landlord: 0 });
  });

  test("always adds up to the full balance", () => {
    const result = finalDistribution(449, [30]);

    expect(result.ok && result.tenant + result.landlord).toBe(449);
  });

  test("rejects discounts larger than the balance", () => {
    expect(finalDistribution(40, [30, 20])).toEqual({ ok: false, reason: "exceeds_deposit" });
  });
});
