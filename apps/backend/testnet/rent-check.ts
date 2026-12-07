import { createHash } from "node:crypto";
import { chain, fundedLease, landlord, signedBy, tenant } from "./funded-lease";

const HOUR_MS = 60 * 60 * 1000;

const { lease } = await fundedLease();

const payment = await chain.lease.buildRentPayment({ leaseId: lease.id, tenant: tenant.publicKey(), month: "2027-01" });
console.log(`✓ El inquilino paga la renta de enero en la app (${await chain.submit(signedBy(payment.xdr, tenant))})`);

const receiptHash = createHash("sha256").update("comprobante SINPE de prueba").digest("hex");
const confirmation = await chain.lease.buildExternalConfirmation({
  leaseId: lease.id,
  landlord: landlord.publicKey(),
  month: "2027-02",
  paidAt: new Date(Date.now() - HOUR_MS),
  receiptHash,
});
console.log(`✓ El propietario confirma el pago por SINPE de febrero (${await chain.submit(signedBy(confirmation.xdr, landlord))})`);
