import { settlementSigningDeadline } from "@domi/domain";
import { mergeSignatures } from "../src/lib/stellar/signatures";
import { chain, fundedLease, landlord, ONE_UNIT, signedBy, tenant } from "./funded-lease";

const DISCOUNT = 3_000_000;

const { lease, escrow, settlement } = await fundedLease();

const disputeHash = await chain.escrow.openDispute(escrow.contractId, `Liquidación final del alquiler ${lease.id}`);
console.log(`✓ El worker abre la disputa técnica de liquidación (${disputeHash})`);

const split = { toTenant: ONE_UNIT - DISCOUNT, toLandlord: DISCOUNT };
const validUntil = settlementSigningDeadline(new Date(), "days");
const resolution = await chain.escrow.buildResolution({
  contractId: escrow.contractId,
  settlement: settlement.address,
  distributions: [
    { address: tenant.publicKey(), amount: split.toTenant },
    { address: landlord.publicKey(), amount: split.toLandlord },
  ],
  validUntil,
});
console.log(`✓ El reparto queda listo para firmar hasta ${resolution.expiresAt.toISOString()}`);

const byTenant = signedBy(resolution.xdr, tenant);
const byLandlord = signedBy(resolution.xdr, landlord);
const merged = mergeSignatures([byTenant, byLandlord], chain.networkPassphrase);
console.log(`✓ Inquilino y propietario firman el reparto por separado (${await chain.submit(merged)})`);

const outcome = await chain.lease.recordDepositOutcome({ leaseId: lease.id, escrow: escrow.contractId, ...split });
console.log(`✓ El worker registra el reparto del depósito (${outcome})`);
