import { and, eq, isNotNull, isNull, type SQL } from "drizzle-orm";
import type { UnsignedTransaction } from "../lib/stellar/unsigned-transaction";
import type { Executor } from "./client";
import { depositSettlements } from "./schema";

export type SettlementParty = "tenant" | "landlord";

export type NewDepositSettlement = {
  leaseId: string;
  toTenant: number;
  toLandlord: number;
  transaction: UnsignedTransaction;
};

const columns = {
  leaseId: depositSettlements.leaseId,
  toTenant: depositSettlements.toTenant,
  toLandlord: depositSettlements.toLandlord,
  unsignedXdr: depositSettlements.unsignedXdr,
  txHash: depositSettlements.txHash,
  signedXdr: depositSettlements.signedXdr,
  expiresAt: depositSettlements.expiresAt,
  tenantSignedAt: depositSettlements.tenantSignedAt,
  landlordSignedAt: depositSettlements.landlordSignedAt,
  mediationRequestedBy: depositSettlements.mediationRequestedBy,
  mediationRequestedAt: depositSettlements.mediationRequestedAt,
  submittedAt: depositSettlements.submittedAt,
};

function transactionColumns(transaction: UnsignedTransaction) {
  return { unsignedXdr: transaction.xdr, txHash: transaction.hash, expiresAt: transaction.expiresAt };
}

export function createDepositSettlementStore(db: Executor) {
  async function changed(leaseId: string, values: Partial<typeof depositSettlements.$inferInsert>, ...conditions: SQL[]) {
    const rows = await db
      .update(depositSettlements)
      .set(values)
      .where(and(eq(depositSettlements.leaseId, leaseId), isNull(depositSettlements.submittedAt), ...conditions))
      .returning({ leaseId: depositSettlements.leaseId });

    return rows.length > 0;
  }

  return {
    async create(input: NewDepositSettlement) {
      const [saved] = await db
        .insert(depositSettlements)
        .values({ leaseId: input.leaseId, toTenant: input.toTenant, toLandlord: input.toLandlord, ...transactionColumns(input.transaction) })
        .onConflictDoNothing()
        .returning(columns);

      return saved ?? null;
    },

    async findByLease(leaseId: string) {
      const [row] = await db.select(columns).from(depositSettlements).where(eq(depositSettlements.leaseId, leaseId));

      return row ?? null;
    },

    renew(leaseId: string, transaction: UnsignedTransaction): Promise<boolean> {
      return changed(
        leaseId,
        { ...transactionColumns(transaction), signedXdr: null },
        isNull(depositSettlements.tenantSignedAt),
        isNull(depositSettlements.landlordSignedAt),
        isNull(depositSettlements.mediationRequestedBy),
      );
    },

    async addSignature(leaseId: string, party: SettlementParty, at: Date, merge: (current: string) => string) {
      return db.transaction(async (tx) => {
        const [row] = await tx
          .select({ unsignedXdr: depositSettlements.unsignedXdr, signedXdr: depositSettlements.signedXdr })
          .from(depositSettlements)
          .where(and(eq(depositSettlements.leaseId, leaseId), isNull(depositSettlements.submittedAt)))
          .for("update");

        if (!row) {
          return null;
        }

        const signedAt = party === "tenant" ? { tenantSignedAt: at } : { landlordSignedAt: at };
        const [saved] = await tx
          .update(depositSettlements)
          .set({ signedXdr: merge(row.signedXdr ?? row.unsignedXdr), ...signedAt })
          .where(eq(depositSettlements.leaseId, leaseId))
          .returning(columns);

        return saved ?? null;
      });
    },

    requestMediation(leaseId: string, userId: string, at: Date): Promise<boolean> {
      return changed(leaseId, { mediationRequestedBy: userId, mediationRequestedAt: at }, isNull(depositSettlements.mediationRequestedBy));
    },

    claim(leaseId: string, at: Date): Promise<boolean> {
      return changed(leaseId, { submittedAt: at });
    },

    async release(leaseId: string): Promise<void> {
      await db.update(depositSettlements).set({ submittedAt: null }).where(eq(depositSettlements.leaseId, leaseId));
    },

    listAwaitingMediation() {
      return db
        .select(columns)
        .from(depositSettlements)
        .where(and(isNotNull(depositSettlements.mediationRequestedBy), isNull(depositSettlements.submittedAt)))
        .orderBy(depositSettlements.mediationRequestedAt);
    },
  };
}

export type DepositSettlementStore = ReturnType<typeof createDepositSettlementStore>;
export type DepositSettlement = NonNullable<Awaited<ReturnType<DepositSettlementStore["findByLease"]>>>;
