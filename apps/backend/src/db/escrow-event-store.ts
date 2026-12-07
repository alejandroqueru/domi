import { and, asc, eq } from "drizzle-orm";
import type { Executor } from "./client";
import { escrowEvents } from "./schema";

export type EscrowEventKind =
  | "lease_proposed"
  | "lease_agreed"
  | "settlement_created"
  | "escrow_deployed"
  | "escrow_funded"
  | "keys_delivered"
  | "entry_confirmed"
  | "claim_evidence_recorded"
  | "claim_decided"
  | "deposit_released"
  | "settlement_dispute_opened"
  | "deposit_split"
  | "rent_paid"
  | "rent_confirmed"
  | "rent_decided"
  | "converted_to_usdc"
  | "deposit_outcome_recorded";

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

    async has(leaseId: string, kind: EscrowEventKind): Promise<boolean> {
      const rows = await db
        .select({ id: escrowEvents.id })
        .from(escrowEvents)
        .where(and(eq(escrowEvents.leaseId, leaseId), eq(escrowEvents.kind, kind)));

      return rows.length > 0;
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
