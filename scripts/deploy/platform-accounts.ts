import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Keypair } from "@stellar/stellar-sdk";
import { loadAccounts } from "../testnet/accounts";
import { fundWithFriendbot } from "../testnet/stellar";
import { fillEmptyValues } from "./env-file";

const envFile = fileURLToPath(new URL("../../.env.local", import.meta.url));

const accounts = loadAccounts();
const sponsor = Keypair.random();
const treasury = Keypair.random();

await fundWithFriendbot(sponsor.publicKey());
await fundWithFriendbot(treasury.publicKey());

const { text, filled } = fillEmptyValues(readFileSync(envFile, "utf8"), {
  SPONSOR_SECRET_KEY: sponsor.secret(),
  TREASURY_SECRET_KEY: treasury.secret(),
  WORKER_SECRET_KEY: accounts.worker.secret(),
  ESCROW_ADMIN_PUBLIC_KEY: accounts.admin.publicKey(),
  MEDIATION_PUBLIC_KEY: accounts.mediation.publicKey(),
});

writeFileSync(envFile, text);

console.log(filled.length > 0 ? `Filled in .env.local: ${filled.join(", ")}` : "Nothing to fill: every platform key already has a value.");
