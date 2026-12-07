import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Keypair, TransactionBuilder } from "@stellar/stellar-sdk";
import { createBlockchain } from "../src/blockchain";
import type { Lease } from "../src/db/lease-store";
import { parseEnv } from "../src/env";
import { hashClaimDecision, hashClaimEvidence } from "../src/lib/claims/claim-hashes";
import { hashInventoryManifest } from "../src/lib/leases/inventory-manifest";
import { hashLeaseRules, RULES_TEMPLATE_VERSION } from "../src/lib/leases/rules-hash";

const ONE_UNIT = 10_000_000;

process.loadEnvFile(fileURLToPath(new URL("../../../.env.local", import.meta.url)));

const accountsFile = fileURLToPath(new URL("../../../scripts/testnet/.accounts.json", import.meta.url));
const secrets: Record<string, string> = JSON.parse(readFileSync(accountsFile, "utf8"));

function keypair(name: string): Keypair {
  const secret = secrets[name];

  if (!secret) {
    throw new Error(`Missing the ${name} test account; run npm run testnet:setup -w @domi/scripts`);
  }

  return Keypair.fromSecret(secret);
}

const env = parseEnv(process.env);
const chain = createBlockchain(env);
const landlord = keypair("landlord");
const tenant = keypair("tenant");

function signedBy(xdr: string, signer: Keypair): string {
  const transaction = TransactionBuilder.fromXDR(xdr, chain.networkPassphrase);
  transaction.sign(signer);

  return transaction.toXDR();
}

const terms = {
  currency: "USDC" as const,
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

const leaseId = randomUUID();

const lease: Lease = {
  ...terms,
  id: leaseId,
  propertyId: randomUUID(),
  hostId: randomUUID(),
  tenantId: randomUUID(),
  status: "aceptado",
  hostWallet: landlord.publicKey(),
  tenantWallet: tenant.publicKey(),
  rulesHash: hashLeaseRules({
    ...terms,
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

const keys = await chain.lease.buildEvidence({
  leaseId,
  by: landlord.publicKey(),
  kind: "InventoryIn",
  hash: hashInventoryManifest({ leaseId, part: "entrada", items: [{ space: "sala", note: null, sha256: "a".repeat(64) }] }),
});
console.log(`✓ El anfitrión entrega las llaves con la huella del inventario (${await chain.submit(signedBy(keys.xdr, landlord))})`);

const confirmation = await chain.lease.buildEvidence({
  leaseId,
  by: tenant.publicKey(),
  kind: "InventoryIn",
  hash: hashInventoryManifest({ leaseId, part: "anexos_entrada", items: [] }),
});
console.log(`✓ El inquilino confirma la entrada (${await chain.submit(signedBy(confirmation.xdr, tenant))})`);

const claimId = randomUUID();
const claimEvidence = await chain.lease.buildEvidence({
  leaseId,
  by: tenant.publicKey(),
  kind: "Claim",
  hash: hashClaimEvidence({ claimId, description: "Prueba de reclamo de entrega", sha256s: ["b".repeat(64)] }),
});
console.log(`✓ El inquilino registra la evidencia del reclamo (${await chain.submit(signedBy(claimEvidence.xdr, tenant))})`);

const decision = await chain.lease.buildClaimDecision({
  leaseId,
  claimId,
  reasonHash: hashClaimDecision({ claimId, decidedFor: "tenant", summary: "Prueba de decisión del mediador" }),
  mediator: env.MEDIATION_PUBLIC_KEY,
});
console.log(`✓ El mediador registra su decisión (${await chain.submit(signedBy(decision.xdr, keypair("mediation")))})`);

console.log(`✓ El worker devuelve el 100% al inquilino (${await chain.escrow.releaseToTenant(escrow.contractId)})`);

const outcome = await chain.lease.recordDepositOutcome({ leaseId, escrow: escrow.contractId, toTenant: lease.depositAmount, toLandlord: 0 });
console.log(`✓ El worker registra el depósito devuelto (${outcome})`);
