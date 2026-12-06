import { canStartLease, type LateFeeRule, type LeaseStatus } from "@domi/domain";
import { and, asc, eq, getTableColumns, isNotNull } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Executor } from "./client";
import { leases, properties, users } from "./schema";

export type Currency = "USD" | "CRC";

export type NewLease = {
  propertyId: string;
  hostId: string;
  currency: Currency;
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
};

export type LeaseSummary = {
  id: string;
  status: LeaseStatus;
  propertyName: string;
  currency: Currency;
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

  return {
    findById,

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
