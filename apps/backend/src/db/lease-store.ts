import { canStartLease, type LateFeeRule, type LeaseCurrency, type LeaseStatus } from "@domi/domain";
import { and, asc, eq, getTableColumns, inArray, isNotNull, isNull } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Executor } from "./client";
import { leases, properties, users } from "./schema";

export type NewLease = {
  propertyId: string;
  hostId: string;
  currency: LeaseCurrency;
  rentAmount: number;
  depositAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  reviewPeriodDays: number;
  claimPeriodDays: number;
  lateFee: LateFeeRule | null;
  lateFeeGraceDays: number;
};

export type Lease = NewLease & {
  id: string;
  tenantId: string | null;
  status: LeaseStatus;
  hostWallet: string;
  tenantWallet: string | null;
  rulesHash: string | null;
  rulesAcceptedAt: Date | null;
  chainProposedAt: Date | null;
  chainAgreedAt: Date | null;
  settlementAddress: string | null;
  escrowContractId: string | null;
  entryInventoryHash: string | null;
  keysDeliveredAt: Date | null;
};

export type LeaseSummary = {
  id: string;
  status: LeaseStatus;
  propertyName: string;
  currency: LeaseCurrency;
  rentAmount: number;
  startDate: string;
  endDate: string;
};

const tenants = alias(users, "tenants");

function lateFeeColumns(rule: LateFeeRule | null) {
  if (!rule) {
    return { lateFeeKind: null, lateFeeValue: null };
  }

  return rule.kind === "fixed"
    ? { lateFeeKind: rule.kind, lateFeeValue: rule.amount }
    : { lateFeeKind: rule.kind, lateFeeValue: rule.basisPoints };
}

function lateFeeRule(kind: "fixed" | "percent" | null, value: number | null): LateFeeRule | null {
  if (kind === null || value === null) {
    return null;
  }

  return kind === "fixed" ? { kind, amount: value } : { kind, basisPoints: value };
}

const summaryColumns = {
  id: leases.id,
  status: leases.status,
  propertyName: properties.name,
  currency: leases.currency,
  rentAmount: leases.rentAmount,
  startDate: leases.startDate,
  endDate: leases.endDate,
};

export function createLeaseStore(db: Executor) {
  async function findById(id: string): Promise<Lease | null> {
    const [row] = await db
      .select({ ...getTableColumns(leases), hostWallet: users.walletAddress, tenantWallet: tenants.walletAddress })
      .from(leases)
      .innerJoin(users, eq(users.id, leases.hostId))
      .leftJoin(tenants, eq(tenants.id, leases.tenantId))
      .where(eq(leases.id, id));

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      propertyId: row.propertyId,
      hostId: row.hostId,
      tenantId: row.tenantId,
      status: row.status,
      currency: row.currency,
      rentAmount: row.rentAmount,
      depositAmount: row.depositAmount,
      paymentDay: row.paymentDay,
      startDate: row.startDate,
      endDate: row.endDate,
      reviewPeriodDays: row.reviewPeriodDays,
      claimPeriodDays: row.claimPeriodDays,
      lateFee: lateFeeRule(row.lateFeeKind, row.lateFeeValue),
      lateFeeGraceDays: row.lateFeeGraceDays,
      hostWallet: row.hostWallet,
      tenantWallet: row.tenantWallet,
      rulesHash: row.rulesHash,
      rulesAcceptedAt: row.rulesAcceptedAt,
      chainProposedAt: row.chainProposedAt,
      chainAgreedAt: row.chainAgreedAt,
      settlementAddress: row.settlementAddress,
      escrowContractId: row.escrowContractId,
      entryInventoryHash: row.entryInventoryHash,
      keysDeliveredAt: row.keysDeliveredAt,
    };
  }

  async function listWhere(condition: ReturnType<typeof eq>): Promise<LeaseSummary[]> {
    return db
      .select(summaryColumns)
      .from(leases)
      .innerJoin(properties, eq(properties.id, leases.propertyId))
      .where(condition)
      .orderBy(asc(leases.createdAt));
  }

  async function updated(leaseId: string, values: Partial<typeof leases.$inferInsert>, condition: SQL | undefined): Promise<boolean> {
    const rows = await db
      .update(leases)
      .set(values)
      .where(and(eq(leases.id, leaseId), condition))
      .returning({ id: leases.id });

    return rows.length > 0;
  }

  return {
    findById,

    markChainProposed(leaseId: string, at: Date): Promise<boolean> {
      return updated(leaseId, { chainProposedAt: at }, and(eq(leases.status, "aceptado"), isNull(leases.chainProposedAt)));
    },

    markChainAgreed(leaseId: string, at: Date): Promise<boolean> {
      return updated(leaseId, { chainAgreedAt: at }, and(isNotNull(leases.chainProposedAt), isNull(leases.chainAgreedAt)));
    },

    setSettlementAddress(leaseId: string, address: string): Promise<boolean> {
      return updated(leaseId, { settlementAddress: address }, isNull(leases.settlementAddress));
    },

    setEscrowContractId(leaseId: string, contractId: string): Promise<boolean> {
      return updated(leaseId, { escrowContractId: contractId }, isNull(leases.escrowContractId));
    },

    markDeposited(leaseId: string): Promise<boolean> {
      return updated(leaseId, { status: "depositado" }, and(eq(leases.status, "aceptado"), isNotNull(leases.escrowContractId)));
    },

    closeEntryInventory(leaseId: string, manifestHash: string): Promise<boolean> {
      return updated(leaseId, { entryInventoryHash: manifestHash }, and(eq(leases.status, "depositado"), isNull(leases.entryInventoryHash)));
    },

    markKeysDelivered(leaseId: string, at: Date): Promise<boolean> {
      return updated(
        leaseId,
        { status: "en_revision_entrada", keysDeliveredAt: at },
        and(eq(leases.status, "depositado"), isNotNull(leases.entryInventoryHash)),
      );
    },

    markActive(leaseId: string): Promise<boolean> {
      return updated(leaseId, { status: "activo" }, eq(leases.status, "en_revision_entrada"));
    },

    async listIdsInStatuses(statuses: LeaseStatus[]): Promise<string[]> {
      const rows = await db.select({ id: leases.id }).from(leases).where(inArray(leases.status, statuses)).orderBy(asc(leases.createdAt));

      return rows.map((row) => row.id);
    },

    markFinished(leaseId: string): Promise<boolean> {
      return updated(leaseId, { status: "finalizado" }, eq(leases.status, "activo"));
    },

    markInClaim(leaseId: string): Promise<boolean> {
      return updated(leaseId, { status: "en_reclamo" }, eq(leases.status, "finalizado"));
    },

    markReleased(leaseId: string): Promise<boolean> {
      return updated(leaseId, { status: "liberado" }, inArray(leases.status, ["finalizado", "en_reclamo"]));
    },

    markCancelled(leaseId: string): Promise<boolean> {
      return updated(leaseId, { status: "cancelado" }, eq(leases.status, "en_revision_entrada"));
    },

    async create(input: NewLease): Promise<Lease | null> {
      const id = await db.transaction(async (tx) => {
        await tx.select({ id: properties.id }).from(properties).where(eq(properties.id, input.propertyId)).for("update");

        const existing = await tx
          .select({ status: leases.status })
          .from(leases)
          .where(eq(leases.propertyId, input.propertyId));

        if (!canStartLease(existing.map((lease) => lease.status))) {
          return null;
        }

        const { lateFee, ...terms } = input;

        const [created] = await tx
          .insert(leases)
          .values({ ...terms, ...lateFeeColumns(lateFee), status: "invitado" })
          .returning({ id: leases.id });

        return created?.id ?? null;
      });

      return id ? findById(id) : null;
    },

    async listForUser(userId: string): Promise<{ asHost: LeaseSummary[]; asTenant: LeaseSummary[] }> {
      const [asHost, asTenant] = await Promise.all([
        listWhere(eq(leases.hostId, userId)),
        listWhere(eq(leases.tenantId, userId)),
      ]);

      return { asHost, asTenant };
    },

    async acceptRules(leaseId: string, tenantId: string, rulesHash: string, acceptedAt: Date): Promise<boolean> {
      const updated = await db
        .update(leases)
        .set({ status: "aceptado", rulesHash, rulesAcceptedAt: acceptedAt })
        .where(
          and(
            eq(leases.id, leaseId),
            eq(leases.tenantId, tenantId),
            eq(leases.status, "invitado"),
            isNotNull(leases.tenantId),
          ),
        )
        .returning({ id: leases.id });

      return updated.length > 0;
    },
  };
}

export type LeaseStore = ReturnType<typeof createLeaseStore>;
