import { Cavos, CavosAuth } from "@cavos/kit";
import { normalizeEmail } from "@/lib/auth/email";
import { normalizeOtpCode } from "@/lib/auth/otp-code";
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

function mapCavosAuthError(error: unknown): Error {
  const message = error instanceof Error ? error.message : "";

  if (message.includes("wrong or has expired") || message.includes("code_rejected")) {
    return new Error("code_rejected");
  }

  if (message.includes("Wait a minute") || message.includes("code_cooldown")) {
    return new Error("code_cooldown");
  }

  if (message.includes("Too many attempts") || message.includes("rate_limited")) {
    return new Error("rate_limited");
  }

  if (message.includes("provider is not supported") || message.includes("email_undeliverable")) {
    return new Error("email_undeliverable");
  }

  if (message.includes("unavailable right now")) {
    return new Error("email_unavailable");
  }

  if (message.includes("no sign-in in progress")) {
    return new Error("otp_session_missing");
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error("unknown");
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

  try {
    await auth.sendOtp(normalized);
  } catch (error) {
    throw mapCavosAuthError(error);
  }
}

export async function connectCavosWithCode(email: string, code: string) {
  const auth = createCavosAuth();
  const appId = requireAppId();
  const normalized = normalizeEmail(email);
  const normalizedCode = normalizeOtpCode(code);

  try {
    await auth.verifyOtp(normalized, normalizedCode);
  } catch (error) {
    throw mapCavosAuthError(error);
  }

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
