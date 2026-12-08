type CavosWallet = {
  status: "undeployed" | "ready" | "needs-device-approval" | string;
  create: () => Promise<void>;
};

export async function ensureCavosWalletDeployed(wallet: CavosWallet): Promise<void> {
  if (wallet.status === "undeployed") {
    await wallet.create();
  }
}
