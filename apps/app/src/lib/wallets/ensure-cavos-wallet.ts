import { hasUsdcTrustline } from "@/lib/wallets/balance";

type CavosWallet = {
  address: string;
  status: "undeployed" | "ready" | "needs-device-approval" | string;
  create: () => Promise<void>;
  addTrustline?: (input: { code: string; issuer: string }) => Promise<unknown>;
};

const USDC_CODE = "USDC";

export async function ensureCavosWalletDeployed(
  wallet: Pick<CavosWallet, "status" | "create">,
): Promise<void> {
  if (wallet.status === "needs-device-approval") {
    throw new Error("cavos_device_approval_required");
  }

  if (wallet.status === "undeployed") {
    await wallet.create();
  }
}

export async function ensureCavosUsdcTrustline(
  wallet: CavosWallet,
  issuer: string,
): Promise<void> {
  if (await hasUsdcTrustline(wallet.address, issuer)) {
    return;
  }

  if (typeof wallet.addTrustline !== "function") {
    throw new Error("cavos_wallet_unavailable");
  }

  await wallet.addTrustline({ code: USDC_CODE, issuer });
}
