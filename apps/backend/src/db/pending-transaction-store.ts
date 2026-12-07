import { and, eq, isNull } from "drizzle-orm";
import type { UnsignedTransaction } from "../lib/stellar/unsigned-transaction";
import type { Executor } from "./client";
import { type PENDING_TRANSACTION_KINDS, pendingTransactions } from "./schema";

export type PendingTransactionKind = (typeof PENDING_TRANSACTION_KINDS)[number];

export type NewPendingTransaction = {
  leaseId: string;
  signerId: string;
  kind: PendingTransactionKind;
  transaction: UnsignedTransaction;
  rentMonth?: string;
  claimId?: string;
};

export type PendingTransaction = {
  id: string;
  leaseId: string;
  signerId: string;
  kind: PendingTransactionKind;
  rentMonth: string | null;
  claimId: string | null;
  unsignedXdr: string;
  txHash: string;
  expiresAt: Date;
  submittedAt: Date | null;
};

const columns = {
  id: pendingTransactions.id,
  leaseId: pendingTransactions.leaseId,
  signerId: pendingTransactions.signerId,
  kind: pendingTransactions.kind,
  rentMonth: pendingTransactions.rentMonth,
  claimId: pendingTransactions.claimId,
  unsignedXdr: pendingTransactions.unsignedXdr,
  txHash: pendingTransactions.txHash,
  expiresAt: pendingTransactions.expiresAt,
  submittedAt: pendingTransactions.submittedAt,
};

export function createPendingTransactionStore(db: Executor) {
  return {
    async replace(input: NewPendingTransaction): Promise<PendingTransaction> {
      return db.transaction(async (tx) => {
        await tx
          .delete(pendingTransactions)
          .where(
            and(
              eq(pendingTransactions.leaseId, input.leaseId),
              eq(pendingTransactions.kind, input.kind),
              isNull(pendingTransactions.submittedAt),
            ),
          );

        const [saved] = await tx
          .insert(pendingTransactions)
          .values({
            leaseId: input.leaseId,
            signerId: input.signerId,
            kind: input.kind,
            rentMonth: input.rentMonth ?? null,
            claimId: input.claimId ?? null,
            unsignedXdr: input.transaction.xdr,
            txHash: input.transaction.hash,
            expiresAt: input.transaction.expiresAt,
          })
          .returning(columns);

        if (!saved) {
          throw new Error(`Pending ${input.kind} for lease ${input.leaseId} was not saved`);
        }

        return saved;
      });
    },

    async findById(id: string): Promise<PendingTransaction | null> {
      const [row] = await db.select(columns).from(pendingTransactions).where(eq(pendingTransactions.id, id));

      return row ?? null;
    },

    async claim(id: string, at: Date): Promise<boolean> {
      const claimed = await db
        .update(pendingTransactions)
        .set({ submittedAt: at })
        .where(and(eq(pendingTransactions.id, id), isNull(pendingTransactions.submittedAt)))
        .returning({ id: pendingTransactions.id });

      return claimed.length > 0;
    },

    async release(id: string): Promise<void> {
      await db.update(pendingTransactions).set({ submittedAt: null }).where(eq(pendingTransactions.id, id));
    },
  };
}

export type PendingTransactionStore = ReturnType<typeof createPendingTransactionStore>;
