import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Keypair, TransactionBuilder } from "@stellar/stellar-sdk";
import type { LeaseCurrency } from "@domi/domain";
import { createBlockchain } from "../src/blockchain";
import type { Lease } from "../src/db/lease-store";
import { parseEnv } from "../src/env";
import { hashLeaseRules, RULES_TEMPLATE_VERSION } from "../src/lib/leases/rules-hash";

export const ONE_UNIT = 10_000_000;

process.loadEnvFile(fileURLToPath(new URL("../../../.env.local", import.meta.url)));

const accountsFile = fileURLToPath(new URL("../../../scripts/testnet/.accounts.json", import.meta.url));
const secrets: Record<string, string> = JSON.parse(readFileSync(accountsFile, "utf8"));

export function keypair(name: string): Keypair {
  const secret = secrets[name];

  if (!secret) {
    throw new Error(`Missing the ${name} test account; run npm run testnet:setup -w @domi/scripts`);
  }

  return Keypair.fromSecret(secret);
}

export const env = parseEnv(process.env);
export const chain = createBlockchain(env);
export const landlord = keypair("landlord");
export const tenant = keypair("tenant");

export function signedBy(xdr: string, signer: Keypair): string {
  const transaction = TransactionBuilder.fromXDR(xdr, chain.networkPassphrase);
  transaction.sign(signer);

  return transaction.toXDR();
}

const terms = {
  rentAmount: ONE_UNIT,
  depositAmount: ONE_UNIT,
  paymentDay: 28,
  startDate: "2027-01-01",
  endDate: "2027-12-31",
  reviewPeriodDays: 3,
  claimPeriodDays: 15,
  lateFee: null,
  lateFeeGraceDays: 0,
};

export async function fundedLease(currency: LeaseCurrency = "USDC") {
  const leaseId = randomUUID();

  const lease: Lease = {
    ...terms,
    currency,
    id: leaseId,
    propertyId: randomUUID(),
    hostId: randomUUID(),
    tenantId: randomUUID(),
    status: "aceptado",
    hostWallet: landlord.publicKey(),
    tenantWallet: tenant.publicKey(),
    rulesHash: hashLeaseRules({
      ...terms,
      currency,
      templateVersion: RULES_TEMPLATE_VERSION,
      leaseId,
      hostWallet: landlord.publicKey(),
      tenantWallet: tenant.publicKey(),
      property: { name: "Prueba", province: "San José", canton: "Escazú", district: "San Rafael", addressLine: null },
    }),
    rulesAcceptedAt: new Date(),
    chainProposedAt: null,
    chainAgreedAt: null,
    settlementAddress: null,
    escrowContractId: null,
    entryInventoryHash: null,
    keysDeliveredAt: null,
  };

  const settlement = await chain.settlements.create({ tenant: tenant.publicKey(), landlord: landlord.publicKey() });
  console.log(`✓ Cuenta de liquidación patrocinada ${settlement.address} (${settlement.txHash})`);

  const proposal = await chain.lease.buildProposal(lease);
  console.log(`✓ El anfitrión propone el acuerdo (${await chain.submit(signedBy(proposal.xdr, landlord))})`);

  const acceptance = await chain.lease.buildAcceptance(lease);
  console.log(`✓ El inquilino acepta el acuerdo (${await chain.submit(signedBy(acceptance.xdr, tenant))})`);

  const escrow = await chain.escrow.deploy({
    leaseId,
    currency: lease.currency,
    depositAmount: lease.depositAmount,
    landlord: landlord.publicKey(),
    tenant: tenant.publicKey(),
    settlement: settlement.address,
  });
  console.log(`✓ El worker despliega el escrow ${escrow.contractId} (${escrow.txHash})`);

  const funding = await chain.escrow.buildFunding({ contractId: escrow.contractId, funder: tenant.publicKey(), amount: lease.depositAmount });
  console.log(`✓ El inquilino deposita con comisión patrocinada (${await chain.submit(signedBy(funding.xdr, tenant))})`);

  return { lease, escrow, settlement };
}
