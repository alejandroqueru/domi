import type { PendingTransaction } from "../../db/pending-transaction-store";

export function pendingResponse(pending: PendingTransaction) {
  return { transactionId: pending.id, xdr: pending.unsignedXdr, expiresAt: pending.expiresAt };
}
