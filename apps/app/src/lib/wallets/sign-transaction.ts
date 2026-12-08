import { Cavos } from "@cavos/kit";
import { StellarWalletsKit } from "@creit.tech/stellar-wallets-kit/sdk";
import { defaultModules } from "@creit.tech/stellar-wallets-kit/modules/utils";
import { FREIGHTER_ID } from "@creit.tech/stellar-wallets-kit/modules/freighter";
import { Networks } from "@creit.tech/stellar-wallets-kit/types";
import { normalizeEmail } from "@/lib/auth/email";
import { readWalletMethod } from "@/lib/auth/wallet-method";
import { createCavosAuth } from "@/lib/wallets/cavos";
import { cavosAppSalt } from "@/lib/wallets/cavos-app-salt";

function networkPassphrase(): string {
  return process.env.NEXT_PUBLIC_STELLAR_NETWORK === "public" ? Networks.PUBLIC : Networks.TESTNET;
}

function ensureFreighter(): void {
  StellarWalletsKit.init({
    modules: defaultModules(),
    selectedWalletId: FREIGHTER_ID,
    network: process.env.NEXT_PUBLIC_STELLAR_NETWORK === "public" ? Networks.PUBLIC : Networks.TESTNET,
  });
}

async function signWithFreighter(xdr: string): Promise<string> {
  ensureFreighter();

  const { address } = await StellarWalletsKit.getAddress();
  const result = await StellarWalletsKit.signTransaction(xdr, {
    networkPassphrase: networkPassphrase(),
    address,
  });

  return result.signedTxXdr;
}

async function signWithCavos(xdr: string): Promise<string> {
  const appId = process.env.NEXT_PUBLIC_CAVOS_APP_ID;

  if (!appId) {
    throw new Error("missing_cavos_app_id");
  }

  const auth = createCavosAuth();
  const identity = auth.restoreIdentity();
  const email = typeof identity?.email === "string" ? normalizeEmail(identity.email) : null;

  if (!email) {
    throw new Error("cavos_session_missing");
  }

  const session = await Cavos.connect({
    chains: ["stellar"],
    defaultChain: "stellar",
    network: "testnet",
    appSalt: cavosAppSalt(email),
    auth,
    appId,
  });

  const wallet = session.wallet("stellar");

  if (wallet.chain !== "stellar") {
    throw new Error("cavos_wallet_unavailable");
  }

  const signer = wallet as { signXdr?: (value: string) => Promise<string> };

  if (typeof signer.signXdr !== "function") {
    throw new Error("cavos_wallet_unavailable");
  }

  return signer.signXdr(xdr);
}

export async function signLeaseTransaction(xdr: string): Promise<string> {
  const method = readWalletMethod();

  if (method === "freighter") {
    return signWithFreighter(xdr);
  }

  if (method === "cavos") {
    return signWithCavos(xdr);
  }

  try {
    return await signWithFreighter(xdr);
  } catch {
    return signWithCavos(xdr);
  }
}
