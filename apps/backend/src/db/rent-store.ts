import type { RentMonthStatus } from "@domi/domain";
import { and, asc, eq } from "drizzle-orm";
import type { Executor } from "./client";
import { paymentReceipts, rentPayments } from "./schema";

export type RentMethod = "usdc" | "xlm" | "sinpe";

export type AppRentPayment = {
  leaseId: string;
  month: string;
  method: Exclude<RentMethod, "sinpe">;
  amount: number;
  txHash: string;
  status: RentMonthStatus;
  paidAt: Date;
};

export type ExternalRentReceipt = {
  leaseId: string;
  month: string;
  amount: number;
  paidAt: Date;
  uploadedBy: string;
  storagePath: string;
  sha256: string;
};

const columns = {
  id: rentPayments.id,
  leaseId: rentPayments.leaseId,
  month: rentPayments.month,
  method: rentPayments.method,
  amount: rentPayments.amount,
  txHash: rentPayments.txHash,
  status: rentPayments.status,
  paidAt: rentPayments.paidAt,
  confirmedBy: rentPayments.confirmedBy,
  confirmedAt: rentPayments.confirmedAt,
};

const receiptColumns = { storagePath: paymentReceipts.storagePath, sha256: paymentReceipts.sha256, uploadedAt: paymentReceipts.uploadedAt };

export function createRentStore(db: Executor) {
  async function findByMonth(leaseId: string, month: string) {
    const [payment] = await db.select(columns).from(rentPayments).where(and(eq(rentPayments.leaseId, leaseId), eq(rentPayments.month, month)));

    if (!payment) {
      return null;
    }

    const receipts = await db.select(receiptColumns).from(paymentReceipts).where(eq(paymentReceipts.rentPaymentId, payment.id)).orderBy(asc(paymentReceipts.uploadedAt));

    return { ...payment, receipt: receipts[0] ?? null };
  }

  return {
    findByMonth,

    listForLease(leaseId: string) {
      return db.select(columns).from(rentPayments).where(eq(rentPayments.leaseId, leaseId)).orderBy(asc(rentPayments.month));
    },

    async recordAppPayment(payment: AppRentPayment): Promise<boolean> {
      const saved = await db
        .insert(rentPayments)
        .values({ ...payment, confirmedAt: payment.paidAt })
        .onConflictDoNothing()
        .returning({ id: rentPayments.id });

      return saved.length > 0;
    },

    async submitReceipt(receipt: ExternalRentReceipt): Promise<boolean> {
      return db.transaction(async (tx) => {
        const [payment] = await tx
          .insert(rentPayments)
          .values({ leaseId: receipt.leaseId, month: receipt.month, method: "sinpe", amount: receipt.amount, status: "pendiente_confirmacion", paidAt: receipt.paidAt })
          .onConflictDoNothing()
          .returning({ id: rentPayments.id });

        if (!payment) {
          return false;
        }

        await tx.insert(paymentReceipts).values({ rentPaymentId: payment.id, storagePath: receipt.storagePath, sha256: receipt.sha256, uploadedBy: receipt.uploadedBy });

        return true;
      });
    },

    async confirmExternal(leaseId: string, month: string, status: RentMonthStatus, txHash: string, at: Date): Promise<boolean> {
      const rows = await db
        .update(rentPayments)
        .set({ status, txHash, confirmedBy: "landlord", confirmedAt: at })
        .where(and(eq(rentPayments.leaseId, leaseId), eq(rentPayments.month, month), eq(rentPayments.status, "pendiente_confirmacion")))
        .returning({ id: rentPayments.id });

      return rows.length > 0;
    },
  };
}

export type RentStore = ReturnType<typeof createRentStore>;
export type RentPaymentRow = NonNullable<Awaited<ReturnType<RentStore["findByMonth"]>>>;
