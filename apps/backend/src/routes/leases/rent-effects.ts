import type { PendingTransaction } from "../../db/pending-transaction-store";
import type { AppDeps } from "../../deps";
import { paidStatus } from "./rent-month";

const METHODS = { USDC: "usdc", XLM: "xlm" } as const;

export async function applyRent(deps: AppDeps, pending: PendingTransaction, txHash: string): Promise<void> {
  const lease = await deps.leases.findById(pending.leaseId);
  const month = pending.rentMonth;

  if (!lease || !month) {
    throw new Error(`Rent transaction ${pending.id} has no lease month`);
  }

  if (pending.kind === "pay_rent") {
    const paidAt = deps.now();
    await deps.rent.recordAppPayment({
      leaseId: lease.id,
      month,
      method: METHODS[lease.currency],
      amount: lease.rentAmount,
      txHash,
      status: paidStatus(lease, month, paidAt),
      paidAt,
    });
    await deps.escrowEvents.record({ leaseId: lease.id, kind: "rent_paid", txHash, details: { month } });

    return;
  }

  const payment = await deps.rent.findByMonth(lease.id, month);

  if (!payment?.paidAt) {
    throw new Error(`Rent of ${month} for lease ${lease.id} has no receipt to confirm`);
  }

  const status = paidStatus(lease, month, payment.paidAt);

  if (pending.kind === "decide_rent") {
    await deps.rent.confirmByPlatform(lease.id, month, status, txHash, deps.now());
    await deps.escrowEvents.record({ leaseId: lease.id, kind: "rent_decided", txHash, details: { month } });

    return;
  }

  await deps.rent.confirmExternal(lease.id, month, status, txHash, deps.now());
  await deps.escrowEvents.record({ leaseId: lease.id, kind: "rent_confirmed", txHash, details: { month } });
}
