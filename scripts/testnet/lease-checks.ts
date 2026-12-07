import { randomBytes } from "node:crypto";
import { Keypair } from "@stellar/stellar-sdk";
import { loadAccounts } from "./accounts";
import { leaseClientFor } from "./lease-client";
import { hashOf, proposeTestLease, read, send, yearMonth } from "./lease-steps";
import { readUsdcBalance } from "./stellar";

const ONE_UNIT = 10_000_000n;
const SECONDS_BEFORE_NOW = 60;

function expectEqual(label: string, actual: unknown, expected: unknown): void {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`);
  }
}

async function main() {
  const accounts = loadAccounts();
  const landlord = leaseClientFor(accounts.landlord);
  const tenant = leaseClientFor(accounts.tenant);
  const platform = leaseClientFor(accounts.mediation);
  const worker = leaseClientFor(accounts.worker);

  const tenantUsdc = await readUsdcBalance(accounts.tenant.publicKey(), accounts.tenant.publicKey());

  if (tenantUsdc < 1) {
    throw new Error(`The tenant needs at least 1 USDC on testnet and has ${tenantUsdc}`);
  }

  const now = new Date();
  const parties = { landlord: accounts.landlord.publicKey(), tenant: accounts.tenant.publicKey() };
  const { leaseId, rulesHash, firstMonth } = await proposeTestLease(landlord, parties, ONE_UNIT, now);

  await send("El inquilino acepta las mismas reglas", tenant.accept_lease({ lease_id: leaseId, rules_hash: rulesHash }));

  const inApp = await send("El inquilino paga la renta en la app", tenant.pay_rent({ lease_id: leaseId, month: firstMonth }));

  const external = await send(
    "El anfitrión confirma un pago por SINPE",
    landlord.confirm_external_payment({
      lease_id: leaseId,
      month: yearMonth(now, 1),
      paid_at: BigInt(Math.floor(now.getTime() / 1000) - SECONDS_BEFORE_NOW),
      receipt_hash: hashOf("comprobante"),
    }),
  );

  await send(
    "El anfitrión registra el inventario de entrada",
    landlord.record_evidence({
      lease_id: leaseId,
      by: accounts.landlord.publicKey(),
      kind: { tag: "InventoryIn", values: undefined },
      hash: hashOf("inventario"),
    }),
  );

  await send(
    "La plataforma registra una decisión",
    platform.record_claim_decision({ lease_id: leaseId, claim_id: randomBytes(16), reason_hash: hashOf("motivo") }),
  );

  await send(
    "El worker registra el depósito devuelto",
    worker.record_deposit_outcome({
      lease_id: leaseId,
      escrow: Keypair.random().publicKey(),
      to_tenant: ONE_UNIT,
      to_landlord: 0n,
    }),
  );

  const xlmLease = await proposeTestLease(landlord, parties, ONE_UNIT, now, "Xlm");

  await send("El inquilino acepta el alquiler en XLM", tenant.accept_lease({ lease_id: xlmLease.leaseId, rules_hash: xlmLease.rulesHash }));

  const inXlm = await send("El inquilino paga la renta en XLM", tenant.pay_rent({ lease_id: xlmLease.leaseId, month: xlmLease.firstMonth }));

  const record = await read(tenant.lease({ lease_id: leaseId }));
  const outcome = await read(tenant.deposit_outcome({ lease_id: leaseId }));

  expectEqual("estado", record.state.tag, "Agreed");
  expectEqual("pago en la app", inApp.source.tag, "App");
  expectEqual("pago externo", external.source.tag, "Landlord");
  expectEqual("meses pagados", record.stats.paid_months, 2);
  expectEqual("meses a tiempo", record.stats.on_time_months, 2);
  expectEqual("depósito al inquilino", outcome.to_tenant, ONE_UNIT);
  expectEqual("renta en XLM", inXlm.amount, ONE_UNIT);

  console.log(`Alquiler ${leaseId.toString("hex")}: ${record.stats.paid_months} de ${record.stats.total_months} meses pagados.`);
}

await main();
