import { Keypair, StrKey } from "@stellar/stellar-sdk";

const CAVOS_PREFIX = "Cavos Signed Message:\n";
const ED25519_SIGNATURE_BYTES = 64;

export type SignatureScheme = "sep53" | "cavos";

export type WalletSignature = { scheme: SignatureScheme; message: string; signature: string; signer: string };

export function cavosMessageBytes(message: string): Uint8Array {
  const encoder = new TextEncoder();
  const body = encoder.encode(message);
  const header = encoder.encode(`${CAVOS_PREFIX}${body.length}\n`);

  const bytes = new Uint8Array(header.length + body.length);
  bytes.set(header);
  bytes.set(body, header.length);

  return bytes;
}

export function verifyWalletSignature(input: WalletSignature): boolean {
  const signature = Buffer.from(input.signature, "base64");

  if (!StrKey.isValidEd25519PublicKey(input.signer) || signature.length !== ED25519_SIGNATURE_BYTES) {
    return false;
  }

  const keypair = Keypair.fromPublicKey(input.signer);

  if (input.scheme === "sep53") {
    return keypair.verifyMessage(input.message, signature);
  }

  return keypair.verify(Buffer.from(cavosMessageBytes(input.message)), signature);
}
