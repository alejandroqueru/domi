import { and, asc, eq, inArray, max } from "drizzle-orm";
import type { Executor } from "./client";
import { properties, propertyPhotos } from "./schema";

export type PropertyInput = {
  name: string;
  province: string;
  canton: string;
  district: string;
  addressLine: string | null;
};

export type PropertyPhoto = { id: string; storagePath: string; position: number };

export type Property = PropertyInput & { id: string; hostId: string; photos: PropertyPhoto[] };

const propertyColumns = {
  id: properties.id,
  hostId: properties.hostId,
  name: properties.name,
  province: properties.province,
  canton: properties.canton,
  district: properties.district,
  addressLine: properties.addressLine,
};

const photoColumns = {
  id: propertyPhotos.id,
  propertyId: propertyPhotos.propertyId,
  storagePath: propertyPhotos.storagePath,
  position: propertyPhotos.position,
};

export function createPropertyStore(db: Executor) {
  async function withPhotos(rows: Omit<Property, "photos">[]): Promise<Property[]> {
    if (rows.length === 0) {
      return [];
    }

    const photos = await db
      .select(photoColumns)
      .from(propertyPhotos)
      .where(
        inArray(
          propertyPhotos.propertyId,
          rows.map((row) => row.id),
        ),
      )
      .orderBy(asc(propertyPhotos.position));

    return rows.map((row) => ({
      ...row,
      photos: photos
        .filter((photo) => photo.propertyId === row.id)
        .map(({ id, storagePath, position }) => ({ id, storagePath, position })),
    }));
  }

  async function findById(id: string): Promise<Property | null> {
    const rows = await db.select(propertyColumns).from(properties).where(eq(properties.id, id));
    const [property] = await withPhotos(rows);

    return property ?? null;
  }

  return {
    findById,

    async create(hostId: string, input: PropertyInput): Promise<Property> {
      const [row] = await db
        .insert(properties)
        .values({ hostId, ...input })
        .returning(propertyColumns);

      if (!row) {
        throw new Error("Property was not created");
      }

      return { ...row, photos: [] };
    },

    async listByHost(hostId: string): Promise<Property[]> {
      const rows = await db
        .select(propertyColumns)
        .from(properties)
        .where(eq(properties.hostId, hostId))
        .orderBy(asc(properties.createdAt));

      return withPhotos(rows);
    },

    async update(id: string, input: PropertyInput): Promise<Property> {
      await db.update(properties).set(input).where(eq(properties.id, id));

      const property = await findById(id);

      if (!property) {
        throw new Error(`Property ${id} does not exist`);
      }

      return property;
    },

    async hasPhoto(propertyId: string, storagePath: string): Promise<boolean> {
      const rows = await db
        .select({ id: propertyPhotos.id })
        .from(propertyPhotos)
        .where(and(eq(propertyPhotos.propertyId, propertyId), eq(propertyPhotos.storagePath, storagePath)));

      return rows.length > 0;
    },

    async addPhoto(propertyId: string, storagePath: string): Promise<PropertyPhoto> {
      const [last] = await db
        .select({ position: max(propertyPhotos.position) })
        .from(propertyPhotos)
        .where(eq(propertyPhotos.propertyId, propertyId));

      const position = last?.position === null || last?.position === undefined ? 0 : last.position + 1;

      const [photo] = await db
        .insert(propertyPhotos)
        .values({ propertyId, storagePath, position })
        .returning({ id: propertyPhotos.id, storagePath: propertyPhotos.storagePath, position: propertyPhotos.position });

      if (!photo) {
        throw new Error("Photo was not added");
      }

      return photo;
    },

    async reorderPhotos(propertyId: string, photoIds: string[]): Promise<boolean> {
      return db.transaction(async (tx) => {
        const current = await tx
          .select({ id: propertyPhotos.id })
          .from(propertyPhotos)
          .where(eq(propertyPhotos.propertyId, propertyId));

        const currentIds = new Set(current.map((photo) => photo.id));
        const isSameSet = photoIds.length === currentIds.size && new Set(photoIds).size === currentIds.size;

        if (!isSameSet || !photoIds.every((id) => currentIds.has(id))) {
          return false;
        }

        for (const [position, id] of photoIds.entries()) {
          await tx.update(propertyPhotos).set({ position }).where(eq(propertyPhotos.id, id));
        }

        return true;
      });
    },
  };
}

export type PropertyStore = ReturnType<typeof createPropertyStore>;
