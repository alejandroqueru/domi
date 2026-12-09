import { addPeriods, CLAIM_RESPONSE_PERIOD, checkDiscount, type TimeScale } from "@domi/domain";
import { and, asc, eq, inArray, lte, or } from "drizzle-orm";
import type { Executor } from "./client";
import { claimEvidence, claims, leases, paymentReceipts } from "./schema";

const OPEN_STATUSES = ["abierto", "aceptado", "disputado", "en_mediacion"] as const;

const EXIT_CLAIM_TYPES = ["multa_atraso", "arreglo"] as const;

export type SettlementClaims = { openClaims: number; acceptedDiscounts: number[] };

export type ClaimFavor = "tenant" | "landlord";

export type ClaimResolution = "pagado_ahora" | "descuento_deposito" | "plataforma" | "devolucion_total";

export type NewDeliveryClaim = {
  leaseId: string;
  openedBy: string;
  amount: number;
  description: string;
  openedAt: Date;
  evidence: { storagePath: string; sha256: string }[];
};

export type LeaseClaimType = "multa_atraso" | "arreglo" | "reporte";

export type NewLeaseClaim = {
  leaseId: string;
  type: LeaseClaimType;
  openedBy: string;
  amount: number;
  description: string;
  rentMonth: string | null;
  citedInventoryItemId: string | null;
  openedAt: Date;
  deposit: number;
  evidence: { storagePath: string; sha256: string; isInvoice: boolean }[];
};

export type ClaimReceipt = { storagePath: string; sha256: string; uploadedBy: string };

export type ClaimDecisionDraft = { decidedFor: ClaimFavor; summary: string; reasonHash: string };

const claimColumns = {
  id: claims.id,
  leaseId: claims.leaseId,
  type: claims.type,
  openedBy: claims.openedBy,
  amount: claims.amount,
  status: claims.status,
  description: claims.description,
  resolution: claims.resolution,
  decidedFor: claims.decidedFor,
  rentMonth: claims.rentMonth,
  citedInventoryItemId: claims.citedInventoryItemId,
  decisionSummary: claims.decisionSummary,
  reasonHash: claims.reasonHash,
  respondedAt: claims.respondedAt,
  resolvedAt: claims.resolvedAt,
  createdAt: claims.createdAt,
};

const evidenceColumns = {
  id: claimEvidence.id,
  storagePath: claimEvidence.storagePath,
  sha256: claimEvidence.sha256,
  isInvoice: claimEvidence.isInvoice,
  uploadedBy: claimEvidence.uploadedBy,
  uploadedAt: claimEvidence.uploadedAt,
};

export function createClaimStore(db: Executor) {
  async function findById(id: string) {
    const [claim] = await db.select(claimColumns).from(claims).where(eq(claims.id, id));

    if (!claim) {
      return null;
    }

    const evidence = await db
      .select(evidenceColumns)
      .from(claimEvidence)
      .where(eq(claimEvidence.claimId, id))
      .orderBy(asc(claimEvidence.uploadedAt), asc(claimEvidence.id));

    return { ...claim, evidence };
  }

  async function transitioned(id: string, values: Partial<typeof claims.$inferInsert>, from: (typeof OPEN_STATUSES)[number][]) {
    const rows = await db
      .update(claims)
      .set(values)
      .where(and(eq(claims.id, id), inArray(claims.status, from)))
      .returning({ id: claims.id });

    return rows.length > 0;
  }

  return {
    findById,

    async createDelivery(input: NewDeliveryClaim) {
      const id = await db.transaction(async (tx) => {
        await tx.select({ id: leases.id }).from(leases).where(eq(leases.id, input.leaseId)).for("update");

        const open = await tx
          .select({ id: claims.id })
          .from(claims)
          .where(and(eq(claims.leaseId, input.leaseId), eq(claims.type, "entrega"), inArray(claims.status, [...OPEN_STATUSES])));

        if (open.length > 0) {
          return null;
        }

        const [created] = await tx
          .insert(claims)
          .values({
            leaseId: input.leaseId,
            type: "entrega",
            openedBy: input.openedBy,
            amount: input.amount,
            description: input.description,
            createdAt: input.openedAt,
          })
          .returning({ id: claims.id });

        if (!created) {
          throw new Error(`Delivery claim for lease ${input.leaseId} was not saved`);
        }

        await tx.insert(claimEvidence).values(input.evidence.map((file) => ({ ...file, claimId: created.id, uploadedBy: input.openedBy, uploadedAt: input.openedAt })));

        return created.id;
      });

      return id ? findById(id) : null;
    },

    async createLeaseClaim(input: NewLeaseClaim) {
      const created = await db.transaction(async (tx) => {
        await tx.select({ id: leases.id }).from(leases).where(eq(leases.id, input.leaseId)).for("update");

        const charged = await tx
          .select({ amount: claims.amount, status: claims.status, resolution: claims.resolution, decidedFor: claims.decidedFor })
          .from(claims)
          .where(and(eq(claims.leaseId, input.leaseId), inArray(claims.type, [...EXIT_CLAIM_TYPES])));
        const committed = charged
          .filter((row) => row.status !== "resuelto" || row.resolution === "descuento_deposito" || (row.resolution === "plataforma" && row.decidedFor === "landlord"))
          .map((row) => row.amount);

        if (input.amount > 0 && !checkDiscount(input.deposit, committed, input.amount).ok) {
          return null;
        }

        const [claim] = await tx
          .insert(claims)
          .values({
            leaseId: input.leaseId,
            type: input.type,
            openedBy: input.openedBy,
            amount: input.amount,
            description: input.description,
            rentMonth: input.rentMonth,
            citedInventoryItemId: input.citedInventoryItemId,
            createdAt: input.openedAt,
          })
          .onConflictDoNothing()
          .returning({ id: claims.id });

        if (!claim) {
          return "duplicate" as const;
        }

        if (input.evidence.length > 0) {
          await tx.insert(claimEvidence).values(input.evidence.map((file) => ({ ...file, claimId: claim.id, uploadedBy: input.openedBy, uploadedAt: input.openedAt })));
        }

        return claim.id;
      });

      if (created === null) {
        return { ok: false as const, reason: "exceeds_deposit" as const };
      }

      if (created === "duplicate") {
        return { ok: false as const, reason: "claim_already_open" as const };
      }

      const claim = await findById(created);

      if (!claim) {
        throw new Error(`Claim ${created} was not saved`);
      }

      return { ok: true as const, claim };
    },

    markDiscounted: (id: string, at: Date) =>
      transitioned(id, { status: "resuelto", resolution: "descuento_deposito", respondedAt: at, resolvedAt: at }, ["abierto"]),

    async markPaidWithReceipt(id: string, receipt: ClaimReceipt, at: Date): Promise<boolean> {
      return db.transaction(async (tx) => {
        const rows = await tx
          .update(claims)
          .set({ status: "aceptado", respondedAt: at })
          .where(and(eq(claims.id, id), eq(claims.status, "abierto")))
          .returning({ id: claims.id });

        if (rows.length === 0) {
          return false;
        }

        await tx.insert(paymentReceipts).values({ claimId: id, ...receipt, uploadedAt: at });

        return true;
      });
    },

    async receiptOf(id: string) {
      const [receipt] = await db
        .select({ storagePath: paymentReceipts.storagePath, sha256: paymentReceipts.sha256, uploadedAt: paymentReceipts.uploadedAt })
        .from(paymentReceipts)
        .where(eq(paymentReceipts.claimId, id));

      return receipt ?? null;
    },

    confirmPayment: (id: string, at: Date) =>
      transitioned(id, { status: "resuelto", resolution: "pagado_ahora", resolvedAt: at }, ["aceptado"]),

    async findOpenDelivery(leaseId: string) {
      const [open] = await db
        .select({ id: claims.id })
        .from(claims)
        .where(and(eq(claims.leaseId, leaseId), eq(claims.type, "entrega"), inArray(claims.status, [...OPEN_STATUSES])));

      return open ? findById(open.id) : null;
    },

    listForLease: (leaseId: string) =>
      db.select(claimColumns).from(claims).where(eq(claims.leaseId, leaseId)).orderBy(asc(claims.createdAt), asc(claims.id)),

    markAccepted: (id: string, at: Date) => transitioned(id, { status: "aceptado", respondedAt: at }, ["abierto"]),

    markDisputed: (id: string, at: Date) => transitioned(id, { status: "en_mediacion", respondedAt: at }, ["abierto"]),

    setDecision: (id: string, draft: ClaimDecisionDraft) =>
      transitioned(
        id,
        { decidedFor: draft.decidedFor, decisionSummary: draft.summary, reasonHash: draft.reasonHash },
        ["abierto", "en_mediacion"],
      ),

    resolve: (id: string, resolution: ClaimResolution, at: Date) =>
      transitioned(id, { status: "resuelto", resolution, resolvedAt: at }, [...OPEN_STATUSES]),

    async listAwaitingMediation(now: Date, scale: TimeScale) {
      const unansweredSince = addPeriods(now, -CLAIM_RESPONSE_PERIOD, scale);

      return db
        .select(claimColumns)
        .from(claims)
        .where(or(eq(claims.status, "en_mediacion"), and(eq(claims.status, "abierto"), lte(claims.createdAt, unansweredSince))))
        .orderBy(asc(claims.createdAt));
    },

    async escalateUnanswered(now: Date, scale: TimeScale): Promise<number> {
      const rows = await db
        .update(claims)
        .set({ status: "en_mediacion" })
        .where(and(eq(claims.status, "abierto"), lte(claims.createdAt, addPeriods(now, -CLAIM_RESPONSE_PERIOD, scale))))
        .returning({ id: claims.id });

      return rows.length;
    },

    async settlementClaims(leaseId: string): Promise<SettlementClaims> {
      const rows = await db
        .select({ amount: claims.amount, status: claims.status, resolution: claims.resolution, decidedFor: claims.decidedFor })
        .from(claims)
        .where(and(eq(claims.leaseId, leaseId), inArray(claims.type, [...EXIT_CLAIM_TYPES])));

      const isDiscount = (row: (typeof rows)[number]) =>
        row.resolution === "descuento_deposito" || (row.resolution === "plataforma" && row.decidedFor === "landlord");

      return {
        openClaims: rows.filter((row) => row.status !== "resuelto").length,
        acceptedDiscounts: rows.filter(isDiscount).map((row) => row.amount),
      };
    },
  };
}

export type ClaimStore = ReturnType<typeof createClaimStore>;
export type Claim = NonNullable<Awaited<ReturnType<ClaimStore["findById"]>>>;
