import { createHmac } from "node:crypto";
import { describe, expect, test } from "vitest";
import { signedWidgetUrl } from "../../src/lib/moonpay/url-signing";
import { isMoonpayWebhook } from "../../src/lib/moonpay/webhook-signature";

describe("signedWidgetUrl", () => {
  test("matches the signature in the MoonPay docs", () => {
    const url = signedWidgetUrl(
      "https://buy-sandbox.moonpay.com",
      { apiKey: "pk_test_DocsVector00", currencyCode: "eth", walletAddress: "0xde0B295669a9FD93d5F28D9Ec85E40f4cb697BAe" },
      "sk_test_DocsVector00",
    );

    expect(url).toBe(
      "https://buy-sandbox.moonpay.com?apiKey=pk_test_DocsVector00&currencyCode=eth&walletAddress=0xde0B295669a9FD93d5F28D9Ec85E40f4cb697BAe" +
        `&signature=${encodeURIComponent("oIJxSghyzll/BLhUFdQZhkxf7DAS8REFaWr/ibO+K8Q=")}`,
    );
  });
});

describe("isMoonpayWebhook", () => {
  const key = "wk_test_key";
  const body = JSON.stringify({ type: "transaction_updated", data: { status: "completed" } });
  const now = new Date("2026-12-06T12:00:00Z");
  const timestamp = now.getTime() / 1000;
  const header = (signedBody: string, at = timestamp) => `t=${at},s=${createHmac("sha256", key).update(`${at}.${signedBody}`).digest("hex")}`;

  test("accepts a body signed with the webhook key", () => {
    expect(isMoonpayWebhook(header(body), body, key, now)).toBe(true);
  });

  test("rejects a changed body, an old timestamp or a missing header", () => {
    expect(isMoonpayWebhook(header(body), `${body} `, key, now)).toBe(false);
    expect(isMoonpayWebhook(header(body, timestamp - 600), body, key, now)).toBe(false);
    expect(isMoonpayWebhook(undefined, body, key, now)).toBe(false);
  });
});
