import { StellarWalletsKit } from "@creit.tech/stellar-wallets-kit/sdk";
import { defaultModules } from "@creit.tech/stellar-wallets-kit/modules/utils";
import { FREIGHTER_ID } from "@creit.tech/stellar-wallets-kit/modules/freighter";
import { Networks } from "@creit.tech/stellar-wallets-kit/types";

let initialized = false;

function ensureInitialized(): void {
  if (initialized) {
    return;
  }

  StellarWalletsKit.init({
    modules: defaultModules(),
    selectedWalletId: FREIGHTER_ID,
    network: process.env.NEXT_PUBLIC_STELLAR_NETWORK === "public" ? Networks.PUBLIC : Networks.TESTNET,
  });

  initialized = true;
}

export async function connectFreighterAddress(): Promise<string> {
  ensureInitialized();

  const { address } = await StellarWalletsKit.authModal();

  return address;
}

export async function signFreighterMessage(message: string): Promise<{
  address: string;
  signature: string;
}> {
  ensureInitialized();

  const { address } = await StellarWalletsKit.getAddress();
  const result = await StellarWalletsKit.signMessage(message, { address });

  return {
    address: result.signerAddress ?? address,
    signature: result.signedMessage,
  };
}
