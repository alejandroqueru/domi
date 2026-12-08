import { describe, expect, test } from "vitest";
import { accountHasUsdcTrustline } from "../../../src/lib/stellar/usdc-conversion";

describe("accountHasUsdcTrustline", () => {
  const issuer = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

  test("returns false when the account only holds XLM", () => {
    expect(
      accountHasUsdcTrustline([{ asset_type: "native", balance: "20.0000000" }], issuer),
    ).toBe(false);
  });

  test("returns true when the USDC trustline for the issuer exists", () => {
    expect(
      accountHasUsdcTrustline(
        [
          { asset_type: "native", balance: "10.0000000" },
          {
            asset_type: "credit_alphanum4",
            asset_code: "USDC",
            asset_issuer: issuer,
            balance: "0.0000000",
          },
        ],
        issuer,
      ),
    ).toBe(true);
  });

  test("ignores a USDC balance from another issuer", () => {
    expect(
      accountHasUsdcTrustline(
        [
          {
            asset_type: "credit_alphanum4",
            asset_code: "USDC",
            asset_issuer: "GOTHERISSUERXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
            balance: "5.0000000",
          },
        ],
        issuer,
      ),
    ).toBe(false);
  });
});
