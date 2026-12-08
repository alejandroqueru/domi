import { Cavos, CavosAuth } from "@cavos/kit";
import { normalizeEmail } from "@/lib/auth/email";
import { cavosAppSalt } from "@/lib/wallets/cavos-app-salt";

function requireAppId(): string {
  const appId = process.env.NEXT_PUBLIC_CAVOS_APP_ID;

  if (!appId) {
    throw new Error("missing_cavos_app_id");
  }

  return appId;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

export function createCavosAuth(): CavosAuth {
  return new CavosAuth({ appId: requireAppId() });
}

export async function sendCavosCode(email: string): Promise<void> {
  const auth = createCavosAuth();
  const normalized = normalizeEmail(email);
  const stored = auth.restoreIdentity();
  const storedEmail = typeof stored?.email === "string" ? normalizeEmail(stored.email) : null;

  if (storedEmail && storedEmail !== normalized) {
    auth.clearStoredIdentity();
  }

  await auth.sendOtp(normalized);
}

export async function connectCavosWithCode(email: string, code: string) {
  const auth = createCavosAuth();
  const appId = requireAppId();
  const normalized = normalizeEmail(email);

  await auth.verifyOtp(normalized, code);

  const session = await Cavos.connect({
    chains: ["stellar"],
    defaultChain: "stellar",
    network: "testnet",
    appSalt: cavosAppSalt(normalized),
    auth,
    appId,
  });

  const wallet = session.wallet("stellar");

  if (wallet.chain !== "stellar") {
    throw new Error("cavos_wallet_unavailable");
  }

  return wallet;
}

export async function signCavosMessage(
  wallet: { address: string; signMessage: (message: string) => Promise<{ signature: Uint8Array; publicKey: string }> },
  message: string,
): Promise<{ signer: string; signature: string }> {
  const signed = await wallet.signMessage(message);

  return {
    signer: signed.publicKey,
    signature: bytesToBase64(signed.signature),
  };
}

