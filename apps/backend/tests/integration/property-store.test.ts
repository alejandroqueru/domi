import { describe, expect, test } from "vitest";
import { createPropertyStore } from "../../src/db/property-store";
import { inRolledBackTransaction } from "./support/database";
import { insertUser } from "./support/fixtures";

const escazu = { name: "Apartamento Escazú", province: "San José", canton: "Escazú", district: "San Rafael", addressLine: null };

describe("property store", () => {
  test("creates an apartment for its host with no photos", async () => {
    await inRolledBackTransaction(async (tx) => {
      const host = await insertUser(tx);

      const property = await createPropertyStore(tx).create(host.id, escazu);

      expect(property).toMatchObject({ ...escazu, hostId: host.id, photos: [] });
    });
  });

  test("lists only the apartments of the host", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createPropertyStore(tx);
      const host = await insertUser(tx);
      const otherHost = await insertUser(tx);
      await store.create(host.id, escazu);
      await store.create(otherHost.id, { ...escazu, name: "Casa en Heredia" });

      const listed = await store.listByHost(host.id);

      expect(listed.map((property) => property.name)).toEqual(["Apartamento Escazú"]);
    });
  });

  test("returns null for an apartment that does not exist", async () => {
    await inRolledBackTransaction(async (tx) => {
      expect(await createPropertyStore(tx).findById("00000000-0000-0000-0000-000000000000")).toBeNull();
    });
  });

  test("updates the name and address", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createPropertyStore(tx);
      const host = await insertUser(tx);
      const property = await store.create(host.id, escazu);

      const updated = await store.update(property.id, { ...escazu, addressLine: "Del parque 200 m norte" });

      expect(updated.addressLine).toBe("Del parque 200 m norte");
    });
  });

  test("adds photos at the end of the order", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createPropertyStore(tx);
      const host = await insertUser(tx);
      const property = await store.create(host.id, escazu);
      await store.addPhoto(property.id, "p/property-photo/a.jpg");
      await store.addPhoto(property.id, "p/property-photo/b.jpg");

      const found = await store.findById(property.id);

      expect(found?.photos.map((photo) => [photo.storagePath, photo.position])).toEqual([
        ["p/property-photo/a.jpg", 0],
        ["p/property-photo/b.jpg", 1],
      ]);
    });
  });

  test("knows when a photo is already stored for the apartment", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createPropertyStore(tx);
      const host = await insertUser(tx);
      const property = await store.create(host.id, escazu);
      await store.addPhoto(property.id, "p/property-photo/a.jpg");

      expect(await store.hasPhoto(property.id, "p/property-photo/a.jpg")).toBe(true);
      expect(await store.hasPhoto(property.id, "p/property-photo/b.jpg")).toBe(false);
    });
  });

  test("reorders the photos", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createPropertyStore(tx);
      const host = await insertUser(tx);
      const property = await store.create(host.id, escazu);
      const first = await store.addPhoto(property.id, "p/property-photo/a.jpg");
      const second = await store.addPhoto(property.id, "p/property-photo/b.jpg");

      const isReordered = await store.reorderPhotos(property.id, [second.id, first.id]);

      const found = await store.findById(property.id);
      expect(isReordered).toBe(true);
      expect(found?.photos.map((photo) => photo.id)).toEqual([second.id, first.id]);
    });
  });

  test("refuses an order that does not list exactly the apartment's photos", async () => {
    await inRolledBackTransaction(async (tx) => {
      const store = createPropertyStore(tx);
      const host = await insertUser(tx);
      const property = await store.create(host.id, escazu);
      const first = await store.addPhoto(property.id, "p/property-photo/a.jpg");
      await store.addPhoto(property.id, "p/property-photo/b.jpg");

      expect(await store.reorderPhotos(property.id, [first.id])).toBe(false);
    });
  });
});
