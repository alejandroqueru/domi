import { Asset, Operation } from "@stellar/stellar-sdk";
import { createAccounts, hasAccounts, loadAccounts } from "./accounts";
import { USDC } from "./config";
import { configureSettlement, SETTLEMENT_THRESHOLD } from "./settlement";
import { fundWithFriendbot, horizon, submitOperations } from "./stellar";

const TENANT_USDC = "20";
const MAX_XLM_FOR_USDC = "1000";

async function isFunded(publicKey: string): Promise<boolean> {
  try {
    await horizon.loadAccount(publicKey);

    return true;
  } catch {
    return false;
  }
}

const accounts = hasAccounts() ? loadAccounts() : createAccounts();

for (const [name, keypair] of Object.entries(accounts)) {
  if (!(await isFunded(keypair.publicKey()))) {
    await fundWithFriendbot(keypair.publicKey());
  }

  console.log(`${name.padEnd(11)} ${keypair.publicKey()}`);
}

for (const keypair of [accounts.tenant, accounts.landlord, accounts.worker]) {
  await submitOperations(keypair, [Operation.changeTrust({ asset: USDC })]);
}

await submitOperations(accounts.tenant, [
  Operation.pathPaymentStrictReceive({
    sendAsset: Asset.native(),
    sendMax: MAX_XLM_FOR_USDC,
    destination: accounts.tenant.publicKey(),
    destAsset: USDC,
    destAmount: TENANT_USDC,
    path: [],
  }),
]);

const settlement = await horizon.loadAccount(accounts.settlement.publicKey());
const isMultisigReady = settlement.thresholds.med_threshold === SETTLEMENT_THRESHOLD;

if (!isMultisigReady) {
  await configureSettlement(accounts.settlement, {
    mediation: accounts.mediation.publicKey(),
    tenant: accounts.tenant.publicKey(),
    landlord: accounts.landlord.publicKey(),
  });
}

console.log("Setup complete: accounts funded, USDC trustlines added, tenant holds USDC, settlement multisig ready.");
