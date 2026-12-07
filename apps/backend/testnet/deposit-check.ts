import { randomUUID } from "node:crypto";
import { hashClaimDecision, hashClaimEvidence } from "../src/lib/claims/claim-hashes";
import { hashInventoryManifest } from "../src/lib/leases/inventory-manifest";
import { chain, env, fundedLease, keypair, landlord, signedBy, tenant } from "./funded-lease";

const { lease, escrow } = await fundedLease();
const leaseId = lease.id;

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
