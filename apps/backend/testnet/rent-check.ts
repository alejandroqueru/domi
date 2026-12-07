import { createHash } from "node:crypto";
import { chain, env, fundedLease, keypair, landlord, signedBy, tenant } from "./funded-lease";

const HOUR_MS = 60 * 60 * 1000;

const { lease } = await fundedLease("XLM");

const payment = await chain.lease.buildRentPayment({ leaseId: lease.id, tenant: tenant.publicKey(), month: "2027-01" });
console.log(`✓ El inquilino paga la renta de enero en XLM en la app (${await chain.submit(signedBy(payment.xdr, tenant))})`);

const receiptHash = createHash("sha256").update("comprobante SINPE de prueba").digest("hex");
const confirmation = await chain.lease.buildExternalConfirmation({
  leaseId: lease.id,
  landlord: landlord.publicKey(),
  month: "2027-02",
  paidAt: new Date(Date.now() - HOUR_MS),
  receiptHash,
});
console.log(`✓ El propietario confirma el pago por SINPE de febrero (${await chain.submit(signedBy(confirmation.xdr, landlord))})`);

const decision = await chain.lease.buildPaymentDecision({
  leaseId: lease.id,
  month: "2027-03",
  paidAt: new Date(Date.now() - HOUR_MS),
  receiptHash,
  reasonHash: createHash("sha256").update("decisión de prueba del mediador").digest("hex"),
  mediator: env.MEDIATION_PUBLIC_KEY,
});
console.log(`✓ El mediador registra un pago que el propietario no confirmó (${await chain.submit(signedBy(decision.xdr, keypair("mediation")))})`);
