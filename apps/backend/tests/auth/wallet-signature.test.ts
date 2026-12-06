import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, test } from "vitest";
import { cavosMessageBytes, verifyWalletSignature } from "../../src/lib/auth/wallet-signature";

const message = "Domi quiere confirmar que esta cuenta es suya.";
const signer = Keypair.random();

function signLikeFreighter(keypair: Keypair, text: string): string {
  return keypair.signMessage(text).toString("base64");
}

function signLikeCavos(keypair: Keypair, text: string): string {
  return keypair.sign(Buffer.from(cavosMessageBytes(text))).toString("base64");
}

describe("verifyWalletSignature", () => {
  test("accepts a Freighter (SEP-53) signature", () => {
    const signature = signLikeFreighter(signer, message);

    expect(verifyWalletSignature({ scheme: "sep53", message, signature, signer: signer.publicKey() })).toBe(true);
  });

  test("accepts a Cavos signature over its prefixed message", () => {
    const signature = signLikeCavos(signer, message);

    expect(verifyWalletSignature({ scheme: "cavos", message, signature, signer: signer.publicKey() })).toBe(true);
  });

  test("rejects a signature from another key", () => {
    const signature = signLikeFreighter(Keypair.random(), message);

    expect(verifyWalletSignature({ scheme: "sep53", message, signature, signer: signer.publicKey() })).toBe(false);
  });

  test("rejects a signature over another message", () => {
    const signature = signLikeFreighter(signer, "otro mensaje");

    expect(verifyWalletSignature({ scheme: "sep53", message, signature, signer: signer.publicKey() })).toBe(false);
  });

  test("rejects a Cavos signature checked as SEP-53", () => {
    const signature = signLikeCavos(signer, message);

    expect(verifyWalletSignature({ scheme: "sep53", message, signature, signer: signer.publicKey() })).toBe(false);
  });

  test("rejects a malformed signer address", () => {
    const signature = signLikeFreighter(signer, message);

    expect(verifyWalletSignature({ scheme: "sep53", message, signature, signer: "not-an-address" })).toBe(false);
  });

  test("measures the Cavos prefix length in bytes, not characters", () => {
    const text = "Código ñ";

    expect(new TextDecoder().decode(cavosMessageBytes(text))).toBe(`Cavos Signed Message:\n10\n${text}`);
  });
});
