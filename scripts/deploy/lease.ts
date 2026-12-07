import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadAccounts } from "../testnet/accounts";
import { USDC_CONTRACT_ID, XLM_CONTRACT_ID } from "../testnet/config";
import { generateLeaseClient } from "./generate-client";

const DEPLOYER = "domi-deployer";
const contractsDir = fileURLToPath(new URL("../../contracts", import.meta.url));
const wasm = "target/wasm32v1-none/release/domi_lease.wasm";

function stellar(args: string[]): string {
  return execFileSync("stellar", args, { cwd: contractsDir, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();
}

const accounts = loadAccounts();

stellar(["keys", "generate", DEPLOYER, "--network", "testnet", "--fund", "--overwrite"]);
stellar(["contract", "build"]);

const contractId = stellar([
  "contract",
  "deploy",
  "--wasm",
  wasm,
  "--source-account",
  DEPLOYER,
  "--network",
  "testnet",
  "--",
  "--platform",
  accounts.mediation.publicKey(),
  "--operator",
  accounts.worker.publicKey(),
  "--usdc",
  USDC_CONTRACT_ID,
  "--xlm",
  XLM_CONTRACT_ID,
]);

generateLeaseClient(contractId);

console.log(`Domi Lease: ${contractId}`);
console.log(`Set NEXT_PUBLIC_LEASE_CONTRACT_ID=${contractId} in .env.local`);
