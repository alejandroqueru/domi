import { and, asc, eq } from "drizzle-orm";
import type { Executor } from "./client";
import { inventoryItems } from "./schema";

export type NewInventoryItem = {
  leaseId: string;
  uploadedBy: string;
  space: string;
  note: string | null;
  storagePath: string;
  sha256: string;
  isAnnex: boolean;
};

export type InventoryItem = NewInventoryItem & { id: string; uploadedAt: Date };

const columns = {
  id: inventoryItems.id,
  leaseId: inventoryItems.leaseId,
  uploadedBy: inventoryItems.uploadedBy,
  space: inventoryItems.space,
  note: inventoryItems.note,
  storagePath: inventoryItems.storagePath,
  sha256: inventoryItems.sha256,
  isAnnex: inventoryItems.isAnnex,
  uploadedAt: inventoryItems.uploadedAt,
};

export function createInventoryStore(db: Executor) {
  function listEntryPart(leaseId: string, isAnnex: boolean): Promise<InventoryItem[]> {
    return db
      .select(columns)
      .from(inventoryItems)
      .where(and(eq(inventoryItems.leaseId, leaseId), eq(inventoryItems.phase, "entrada"), eq(inventoryItems.isAnnex, isAnnex)))
      .orderBy(asc(inventoryItems.uploadedAt), asc(inventoryItems.id));
  }

  return {
    async add(item: NewInventoryItem): Promise<InventoryItem> {
      const [added] = await db
        .insert(inventoryItems)
        .values({ ...item, phase: "entrada" })
        .returning(columns);

      if (!added) {
        throw new Error(`Inventory item for lease ${item.leaseId} was not saved`);
      }

      return added;
    },

    listEntry: (leaseId: string) => listEntryPart(leaseId, false),

    listAnnexes: (leaseId: string) => listEntryPart(leaseId, true),

    async hasFile(leaseId: string, storagePath: string): Promise<boolean> {
      const rows = await db
        .select({ id: inventoryItems.id })
        .from(inventoryItems)
        .where(and(eq(inventoryItems.leaseId, leaseId), eq(inventoryItems.storagePath, storagePath)));

      return rows.length > 0;
    },

    async removeEntryItem(leaseId: string, itemId: string): Promise<boolean> {
      const rows = await db
        .delete(inventoryItems)
        .where(
          and(
            eq(inventoryItems.id, itemId),
            eq(inventoryItems.leaseId, leaseId),
            eq(inventoryItems.phase, "entrada"),
            eq(inventoryItems.isAnnex, false),
          ),
        )
        .returning({ id: inventoryItems.id });

      return rows.length > 0;
    },
  };
}

export type InventoryStore = ReturnType<typeof createInventoryStore>;
