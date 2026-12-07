import { Cavos, CavosAuth } from "@cavos/kit";

const APP_SALT = "domi";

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
  await createCavosAuth().sendOtp(email);
}

export async function connectCavosWithCode(email: string, code: string) {
  const auth = createCavosAuth();
  const appId = requireAppId();

  await auth.verifyOtp(email, code);

  const session = await Cavos.connect({
    chains: ["stellar"],
    defaultChain: "stellar",
    network: "testnet",
    appSalt: APP_SALT,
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

export async function startCavosGoogleSignIn(): Promise<void> {
  const auth = createCavosAuth();
  const url = await auth.getGoogleOAuthUrl(`${window.location.origin}/iniciar-sesion`);

  window.location.assign(url);
}
