import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Asset, Networks } from "@stellar/stellar-sdk";

const rootEnvFile = fileURLToPath(new URL("../../.env.local", import.meta.url));

if (existsSync(rootEnvFile)) {
  process.loadEnvFile(rootEnvFile);
}

export const NETWORK_PASSPHRASE = Networks.TESTNET;
export const HORIZON_URL = "https://horizon-testnet.stellar.org";
export const RPC_URL = "https://soroban-testnet.stellar.org";
export const FRIENDBOT_URL = "https://friendbot.stellar.org";
export const TRUSTLESS_WORK_API_URL = process.env.TRUSTLESS_WORK_API_URL ?? "https://beta.api.trustlesswork.com";
export const USDC = new Asset("USDC", "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5");
export const USDC_CONTRACT_ID = USDC.contractId(NETWORK_PASSPHRASE);
export const XLM_CONTRACT_ID = Asset.native().contractId(NETWORK_PASSPHRASE);

export function requireTrustlessWorkApiKey(): string {
  const apiKey = process.env.TRUSTLESS_WORK_API_KEY;

  if (!apiKey) {
    throw new Error("TRUSTLESS_WORK_API_KEY is missing in .env.local");
  }

  return apiKey;
}
