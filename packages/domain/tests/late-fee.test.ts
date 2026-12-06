import { describe, expect, test } from "vitest";
import { checkFineClaim, lateFee } from "../src/late-fee";

const rent = 4_500_000_000;

describe("lateFee", () => {
  test("is zero without a late fee clause", () => {
    expect(lateFee(null, rent, "pagada_con_atraso")).toBe(0);
  });

  test("is zero when the rent was paid on time", () => {
    expect(lateFee({ kind: "fixed", amount: 100_000_000 }, rent, "pagada_a_tiempo")).toBe(0);
  });

  test("applies a fixed fee to a late payment", () => {
    expect(lateFee({ kind: "fixed", amount: 100_000_000 }, rent, "pagada_con_atraso")).toBe(100_000_000);
  });

  test("applies a percentage of the rent to an overdue month", () => {
    expect(lateFee({ kind: "percent", basisPoints: 500 }, rent, "vencida")).toBe(225_000_000);
  });

  test("rounds a percentage down to a whole unit", () => {
    expect(lateFee({ kind: "percent", basisPoints: 333 }, 1_000, "vencida")).toBe(33);
  });
});

describe("checkFineClaim", () => {
  const rule = { kind: "fixed", amount: 100_000_000 } as const;

  test("accepts a fine up to the agreed amount", () => {
    expect(checkFineClaim(rule, rent, 100_000_000)).toEqual({ ok: true });
  });

  test("rejects a fine without a clause in the contract", () => {
    expect(checkFineClaim(null, rent, 100_000_000)).toEqual({ ok: false, reason: "no_clause" });
  });

  test("rejects a fine above the agreed amount", () => {
    expect(checkFineClaim(rule, rent, 100_000_001)).toEqual({ ok: false, reason: "exceeds_agreed" });
  });

  test("rejects a zero fine", () => {
    expect(checkFineClaim(rule, rent, 0)).toEqual({ ok: false, reason: "invalid_amount" });
  });
});
