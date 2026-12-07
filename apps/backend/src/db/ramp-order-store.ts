import { and, desc, eq, notInArray } from "drizzle-orm";
import type { RampOrderUpdate } from "../deps";
import type { Executor } from "./client";
import { rampOrders } from "./schema";

const FINAL_STATUSES = ["completed", "failed"] as const;

export type NewRampOrder = { userId: string; leaseId: string | null; walletAddress: string; currencyCode: string; fiatCents: number };

const columns = {
  id: rampOrders.id,
  userId: rampOrders.userId,
  leaseId: rampOrders.leaseId,
  externalId: rampOrders.externalId,
  status: rampOrders.status,
  walletAddress: rampOrders.walletAddress,
  currencyCode: rampOrders.currencyCode,
  fiatCents: rampOrders.fiatAmount,
  cryptoAmount: rampOrders.cryptoAmount,
  cryptoTxHash: rampOrders.cryptoTxHash,
  createdAt: rampOrders.createdAt,
  updatedAt: rampOrders.updatedAt,
};

export function createRampOrderStore(db: Executor) {
  return {
    async create(order: NewRampOrder) {
      const [saved] = await db
        .insert(rampOrders)
        .values({ userId: order.userId, leaseId: order.leaseId, provider: "moonpay", walletAddress: order.walletAddress, currencyCode: order.currencyCode, fiatAmount: order.fiatCents })
        .returning(columns);

      if (!saved) {
        throw new Error("Ramp order was not saved");
      }

      return saved;
    },

    async findById(id: string) {
      const [order] = await db.select(columns).from(rampOrders).where(eq(rampOrders.id, id));

      return order ?? null;
    },

    listForUser(userId: string) {
      return db.select(columns).from(rampOrders).where(eq(rampOrders.userId, userId)).orderBy(desc(rampOrders.createdAt));
    },

    async apply(update: RampOrderUpdate): Promise<boolean> {
      const rows = await db
        .update(rampOrders)
        .set({ status: update.status, externalId: update.externalId, cryptoAmount: update.cryptoAmount, cryptoTxHash: update.cryptoTxHash })
        .where(and(eq(rampOrders.id, update.orderId), notInArray(rampOrders.status, [...FINAL_STATUSES])))
        .returning({ id: rampOrders.id });

      return rows.length > 0;
    },
  };
}

export type RampOrderStore = ReturnType<typeof createRampOrderStore>;
export type RampOrder = NonNullable<Awaited<ReturnType<RampOrderStore["findById"]>>>;
