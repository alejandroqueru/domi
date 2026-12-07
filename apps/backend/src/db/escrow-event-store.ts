import { asc, eq } from "drizzle-orm";
import type { Executor } from "./client";
import { escrowEvents } from "./schema";

export type EscrowEventKind =
  | "lease_proposed"
  | "lease_agreed"
  | "settlement_created"
  | "escrow_deployed"
  | "escrow_funded"
  | "keys_delivered"
  | "entry_confirmed";

export type EscrowEvent = {
  leaseId: string;
  kind: EscrowEventKind;
  txHash: string;
  details: Record<string, string> | null;
};

export function createEscrowEventStore(db: Executor) {
  return {
    async record(event: EscrowEvent): Promise<void> {
      await db.insert(escrowEvents).values(event);
    },

    async listForLease(leaseId: string) {
      return db
        .select({ kind: escrowEvents.kind, txHash: escrowEvents.txHash, details: escrowEvents.details, createdAt: escrowEvents.createdAt })
        .from(escrowEvents)
        .where(eq(escrowEvents.leaseId, leaseId))
        .orderBy(asc(escrowEvents.createdAt), asc(escrowEvents.id));
    },
  };
}

export type EscrowEventStore = ReturnType<typeof createEscrowEventStore>;
