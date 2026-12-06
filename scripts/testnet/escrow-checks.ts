import type { Keypair } from "@stellar/stellar-sdk";
import { loadAccounts } from "./accounts";
import { USDC_CONTRACT_ID } from "./config";
import {
  buildHalfSplit,
  deployEscrow,
  escrowFields,
  fundEscrow,
  leaseRoles,
  openDispute,
} from "./escrow-steps";
import { signXdr } from "./stellar";
import { buildAndSend, type EscrowRoles, getEscrow, sendSignedXdr } from "./trustless-work";

type CheckResult = { check: string; expected: "accepted" | "rejected"; actual: "accepted" | "rejected"; detail: string };

const accounts = loadAccounts();
const results: CheckResult[] = [];

async function record(check: string, expected: CheckResult["expected"], action: () => Promise<unknown>) {
  try {
    const outcome = await action();

    results.push({ check, expected, actual: "accepted", detail: JSON.stringify(outcome).slice(0, 160) });
  } catch (error) {
    results.push({ check, expected, actual: "rejected", detail: String(error).slice(0, 300) });
  }
}

async function splitInHalf(contractId: string, signers: Keypair[]) {
  const unsignedXdr = await buildHalfSplit(accounts, contractId, accounts.settlement.publicKey());

  return sendSignedXdr(signXdr(unsignedXdr, signers));
}

async function updateEscrow(contractId: string, title: string, roles: EscrowRoles) {
  return buildAndSend(
    "PUT",
    "update",
    { contractId, admin: accounts.admin.publicKey(), escrow: escrowFields(title, roles) },
    [accounts.admin],
  );
}

const partiesEscrow = await deployEscrow(accounts, "Check 1: both parties split", leaseRoles(accounts));
await fundEscrow(partiesEscrow, accounts.tenant);
await openDispute(partiesEscrow, accounts.tenant);

await record("1a. multisig resolver, tenant signature only (weight 1)", "rejected", () =>
  splitInHalf(partiesEscrow, [accounts.tenant]),
);
await record("1b. multisig resolver, tenant + landlord (weight 2)", "accepted", () =>
  splitInHalf(partiesEscrow, [accounts.tenant, accounts.landlord]),
);

const mediationEscrow = await deployEscrow(accounts, "Check 1c and 2", leaseRoles(accounts));

await record("2a. admin updates the title before funding (control)", "accepted", () =>
  updateEscrow(mediationEscrow, "Check 1c and 2 (renamed)", leaseRoles(accounts)),
);

await fundEscrow(mediationEscrow, accounts.tenant);

await record("2b. admin changes the receiver after funding", "rejected", () =>
  updateEscrow(mediationEscrow, "Check 1c and 2", leaseRoles(accounts, { receiver: accounts.landlord.publicKey() })),
);
await record("2c. receiver on-chain is still the tenant", "accepted", async () => {
  const escrow = await getEscrow(mediationEscrow);

  if (escrow.roles.receiver !== accounts.tenant.publicKey()) {
    throw new Error(`Receiver changed to ${escrow.roles.receiver}`);
  }

  return { receiver: escrow.roles.receiver };
});

await openDispute(mediationEscrow, accounts.tenant);

await record("1c. multisig resolver, mediation key alone (weight 2)", "accepted", () =>
  splitInHalf(mediationEscrow, [accounts.mediation]),
);

await record("6. contract address (C...) as dispute resolver", "accepted", () =>
  deployEscrow(accounts, "Check 6: contract resolver", leaseRoles(accounts, { disputeResolvers: [USDC_CONTRACT_ID] })),
);

for (const result of results) {
  const verdict = result.expected === result.actual ? "PASS" : "FAIL";

  console.log(`${verdict}  ${result.check}\n      expected ${result.expected}, got ${result.actual}: ${result.detail}\n`);
}
