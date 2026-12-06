import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, test } from "vitest";
import { createChallenge, readChallenge } from "../../src/lib/auth/challenge";

const secret = "a-session-secret-that-is-long-enough-for-tests";
const address = Keypair.random().publicKey();
const issuedAt = new Date("2026-12-06T12:00:00Z");

describe("createChallenge", () => {
  test("names the account and the expiry in the message", () => {
    const { message } = createChallenge(address, issuedAt, secret);

    expect(message).toContain(address);
    expect(message).toContain("2026-12-06T12:05:00.000Z");
  });

  test("uses a new code every time", () => {
    expect(createChallenge(address, issuedAt, secret).message).not.toBe(createChallenge(address, issuedAt, secret).message);
  });
});

describe("readChallenge", () => {
  test("accepts an untouched challenge before it expires", () => {
    const challenge = createChallenge(address, issuedAt, secret);

    expect(readChallenge(challenge, secret, new Date("2026-12-06T12:04:59Z"))).toEqual({ ok: true, address });
  });

  test("rejects an expired challenge", () => {
    const challenge = createChallenge(address, issuedAt, secret);

    expect(readChallenge(challenge, secret, new Date("2026-12-06T12:05:00Z"))).toEqual({ ok: false, reason: "expired" });
  });

  test("rejects a message changed after it was issued", () => {
    const challenge = createChallenge(address, issuedAt, secret);
    const otherAddress = Keypair.random().publicKey();
    const tampered = { ...challenge, message: challenge.message.replace(address, otherAddress) };

    expect(readChallenge(tampered, secret, issuedAt)).toEqual({ ok: false, reason: "tampered" });
  });

  test("rejects a challenge issued with another secret", () => {
    const challenge = createChallenge(address, issuedAt, "another-secret-that-is-also-long-enough");

    expect(readChallenge(challenge, secret, issuedAt)).toEqual({ ok: false, reason: "tampered" });
  });
});
