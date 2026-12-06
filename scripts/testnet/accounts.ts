import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Keypair } from "@stellar/stellar-sdk";

const ACCOUNT_NAMES = ["tenant", "landlord", "worker", "admin", "mediation", "settlement"] as const;

export type AccountName = (typeof ACCOUNT_NAMES)[number];
export type Accounts = Record<AccountName, Keypair>;

const accountsFile = fileURLToPath(new URL("./.accounts.json", import.meta.url));

export function hasAccounts(): boolean {
  return existsSync(accountsFile);
}

export function createAccounts(): Accounts {
  const secrets = Object.fromEntries(ACCOUNT_NAMES.map((name) => [name, Keypair.random().secret()]));

  writeFileSync(accountsFile, JSON.stringify(secrets, null, 2));

  return loadAccounts();
}

export function loadAccounts(): Accounts {
  const secrets: Record<string, string> = JSON.parse(readFileSync(accountsFile, "utf8"));

  const entries = ACCOUNT_NAMES.map((name) => {
    const secret = secrets[name];

    if (!secret) {
      throw new Error(`Missing secret for ${name} in ${accountsFile}`);
    }

    return [name, Keypair.fromSecret(secret)];
  });

  return Object.fromEntries(entries);
}
