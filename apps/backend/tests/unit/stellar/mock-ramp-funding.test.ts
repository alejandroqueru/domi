import { describe, expect, test } from "vitest";
import { mockRampCryptoAmount, mockRampWholeXlm } from "../../../src/lib/stellar/mock-ramp-funding";

describe("mockRampWholeXlm", () => {
  test("credits one XLM per dollar for the mock ramp", () => {
    expect(mockRampWholeXlm(2000)).toBe(20);
    expect(mockRampCryptoAmount(2000)).toBe(200_000_000);
  });
});
