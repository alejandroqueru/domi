import { describe, expect, test } from "vitest";
import { depositPhase } from "@/lib/deposit/deposit-phase";

describe("depositPhase", () => {
  test("marks deposited leases as confirmed", () => {
    expect(
      depositPhase({
        status: "depositado",
        depositAmount: 18_500_000_000,
        availableBalance: 0,
        signing: false,
      }),
    ).toBe("confirmed");
  });

  test("marks signing when the tenant started the wallet step", () => {
    expect(
      depositPhase({
        status: "aceptado",
        depositAmount: 18_500_000_000,
        availableBalance: 20_000_000_000,
        signing: true,
      }),
    ).toBe("signing");
  });

  test("marks insufficient when the wallet balance is below the deposit", () => {
    expect(
      depositPhase({
        status: "aceptado",
        depositAmount: 18_500_000_000,
        availableBalance: 13_000_000_000,
        signing: false,
      }),
    ).toBe("insufficient");
  });

  test("marks ready when the wallet can cover the deposit", () => {
    expect(
      depositPhase({
        status: "aceptado",
        depositAmount: 18_500_000_000,
        availableBalance: 20_000_000_000,
        signing: false,
      }),
    ).toBe("ready");
  });
});
