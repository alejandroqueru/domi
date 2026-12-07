import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, test } from "vitest";
import { describeUnsigned, isSignedVersionOf } from "../../src/lib/stellar/unsigned-transaction";
import { TEST_NOW } from "../support/deps";
import { signed, TEST_NETWORK, unsignedPayment } from "../support/transactions";

const signer = Keypair.random();

describe("describeUnsigned", () => {
  test("returns the hex hash and the moment the transaction stops being valid", () => {
    const xdr = unsignedPayment(signer.publicKey(), TEST_NOW, 300);

    const described = describeUnsigned(xdr, TEST_NETWORK);

    expect(described.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(described.expiresAt).toEqual(new Date(TEST_NOW.getTime() + 300_000));
  });

  test("refuses a transaction without an expiry", () => {
    const xdr = unsignedPayment(signer.publicKey(), new Date(0), 0);

    expect(() => describeUnsigned(xdr, TEST_NETWORK)).toThrow("expiry");
  });
});

describe("isSignedVersionOf", () => {
  test("accepts the same transaction once it is signed", () => {
    const xdr = unsignedPayment(signer.publicKey(), TEST_NOW);
    const { hash } = describeUnsigned(xdr, TEST_NETWORK);

    expect(isSignedVersionOf(signed(xdr, signer), hash, TEST_NETWORK)).toBe(true);
  });

  test("rejects a different transaction", () => {
    const { hash } = describeUnsigned(unsignedPayment(signer.publicKey(), TEST_NOW), TEST_NETWORK);
    const other = signed(unsignedPayment(signer.publicKey(), TEST_NOW), signer);

    expect(isSignedVersionOf(other, hash, TEST_NETWORK)).toBe(false);
  });

  test("rejects text that is not a transaction", () => {
    expect(isSignedVersionOf("not-xdr", "0".repeat(64), TEST_NETWORK)).toBe(false);
  });
});
