import type { RentMonthStatus } from "@domi/domain";
import { and, asc, desc, eq, isNotNull, isNull, type SQL } from "drizzle-orm";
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
  uploadedAt: Date;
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
  decisionRequestedAt: rentPayments.decisionRequestedAt,
  rejectedAt: rentPayments.rejectedAt,
  decisionSummary: rentPayments.decisionSummary,
  reasonHash: rentPayments.reasonHash,
};

const CLEARED_DECISION = { confirmedBy: null, decisionRequestedAt: null, rejectedAt: null, decisionSummary: null, reasonHash: null };

export type RentDecisionDraft = { summary: string; reasonHash: string };

const receiptColumns = { storagePath: paymentReceipts.storagePath, sha256: paymentReceipts.sha256, uploadedAt: paymentReceipts.uploadedAt };

export function createRentStore(db: Executor) {
  async function awaiting(leaseId: string, month: string, values: Partial<typeof rentPayments.$inferInsert>, ...conditions: SQL[]): Promise<boolean> {
    const rows = await db
      .update(rentPayments)
      .set(values)
      .where(
        and(
          eq(rentPayments.leaseId, leaseId),
          eq(rentPayments.month, month),
          eq(rentPayments.status, "pendiente_confirmacion"),
          isNull(rentPayments.rejectedAt),
          ...conditions,
        ),
      )
      .returning({ id: rentPayments.id });

    return rows.length > 0;
  }

  async function findByMonth(leaseId: string, month: string) {
    const [payment] = await db.select(columns).from(rentPayments).where(and(eq(rentPayments.leaseId, leaseId), eq(rentPayments.month, month)));

    if (!payment) {
      return null;
    }

    const receipts = await db.select(receiptColumns).from(paymentReceipts).where(eq(paymentReceipts.rentPaymentId, payment.id)).orderBy(desc(paymentReceipts.uploadedAt), desc(paymentReceipts.id));

    return { ...payment, receipt: receipts[0] ?? null };
  }

  return {
    findByMonth,

    listForLease(leaseId: string) {
      return db.select(columns).from(rentPayments).where(eq(rentPayments.leaseId, leaseId)).orderBy(asc(rentPayments.month));
    },

    async recordAppPayment(payment: AppRentPayment): Promise<boolean> {
      const values = { ...payment, confirmedAt: payment.paidAt };
      const saved = await db
        .insert(rentPayments)
        .values(values)
        .onConflictDoUpdate({ target: [rentPayments.leaseId, rentPayments.month], set: { ...values, ...CLEARED_DECISION }, setWhere: isNotNull(rentPayments.rejectedAt) })
        .returning({ id: rentPayments.id });

      return saved.length > 0;
    },

    async submitReceipt(receipt: ExternalRentReceipt): Promise<boolean> {
      return db.transaction(async (tx) => {
        const values = {
          leaseId: receipt.leaseId,
          month: receipt.month,
          method: "sinpe" as const,
          amount: receipt.amount,
          status: "pendiente_confirmacion" as const,
          paidAt: receipt.paidAt,
          txHash: null,
          confirmedAt: null,
        };
        const [payment] = await tx
          .insert(rentPayments)
          .values(values)
          .onConflictDoUpdate({ target: [rentPayments.leaseId, rentPayments.month], set: { ...values, ...CLEARED_DECISION }, setWhere: isNotNull(rentPayments.rejectedAt) })
          .returning({ id: rentPayments.id });

        if (!payment) {
          return false;
        }

        await tx.insert(paymentReceipts).values({ rentPaymentId: payment.id, storagePath: receipt.storagePath, sha256: receipt.sha256, uploadedBy: receipt.uploadedBy, uploadedAt: receipt.uploadedAt });

        return true;
      });
    },

    confirmExternal(leaseId: string, month: string, status: RentMonthStatus, txHash: string, at: Date): Promise<boolean> {
      return awaiting(leaseId, month, { status, txHash, confirmedBy: "landlord", confirmedAt: at });
    },

    requestDecision(leaseId: string, month: string, at: Date): Promise<boolean> {
      return awaiting(leaseId, month, { decisionRequestedAt: at }, isNull(rentPayments.decisionRequestedAt));
    },

    setDecision(leaseId: string, month: string, draft: RentDecisionDraft): Promise<boolean> {
      return awaiting(leaseId, month, { decisionSummary: draft.summary, reasonHash: draft.reasonHash }, isNotNull(rentPayments.decisionRequestedAt));
    },

    confirmByPlatform(leaseId: string, month: string, status: RentMonthStatus, txHash: string, at: Date): Promise<boolean> {
      return awaiting(leaseId, month, { status, txHash, confirmedBy: "platform_decision", confirmedAt: at }, isNotNull(rentPayments.decisionRequestedAt));
    },

    reject(leaseId: string, month: string, draft: RentDecisionDraft, at: Date): Promise<boolean> {
      return awaiting(
        leaseId,
        month,
        { rejectedAt: at, decisionSummary: draft.summary, reasonHash: draft.reasonHash },
        isNotNull(rentPayments.decisionRequestedAt),
      );
    },

    listAwaitingDecision() {
      return db
        .select(columns)
        .from(rentPayments)
        .where(and(eq(rentPayments.status, "pendiente_confirmacion"), isNotNull(rentPayments.decisionRequestedAt), isNull(rentPayments.rejectedAt)))
        .orderBy(asc(rentPayments.decisionRequestedAt));
    },
  };
}

export type RentStore = ReturnType<typeof createRentStore>;
export type RentPaymentRow = NonNullable<Awaited<ReturnType<RentStore["findByMonth"]>>>;
