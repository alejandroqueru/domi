import { Horizon } from "@stellar/stellar-sdk";
import { ASSET_SCALE } from "@/lib/money/units";

const DEFAULT_HORIZON = "https://horizon-testnet.stellar.org";

type HorizonBalance = {
  asset_type: string;
  asset_code?: string;
  asset_issuer?: string;
  balance: string;
};

function horizonUrl(): string {
  return process.env.NEXT_PUBLIC_STELLAR_HORIZON_URL ?? DEFAULT_HORIZON;
}

function usdcIssuer(): string | undefined {
  return process.env.NEXT_PUBLIC_USDC_ISSUER;
}

function toMinorUnits(balance: string): number {
  return Math.round(Number(balance) * ASSET_SCALE);
}

export async function loadWalletBalance(
  address: string,
  currency: "USDC" | "XLM",
): Promise<number> {
  const server = new Horizon.Server(horizonUrl());
  const account = await server.loadAccount(address);
  const balances = account.balances as HorizonBalance[];

  if (currency === "XLM") {
    const native = balances.find((entry) => entry.asset_type === "native");

    return native ? toMinorUnits(native.balance) : 0;
  }

  const issuer = usdcIssuer();
  const usdc = balances.find(
    (entry) => entry.asset_code === "USDC" && (!issuer || entry.asset_issuer === issuer),
  );

  return usdc ? toMinorUnits(usdc.balance) : 0;
}

export async function hasUsdcTrustline(address: string, issuer: string): Promise<boolean> {
  const server = new Horizon.Server(horizonUrl());
  const account = await server.loadAccount(address);
  const balances = account.balances as HorizonBalance[];

  return balances.some(
    (entry) => entry.asset_code === "USDC" && entry.asset_issuer === issuer,
  );
}
