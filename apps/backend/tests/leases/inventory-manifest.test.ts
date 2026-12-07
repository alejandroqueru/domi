import { describe, expect, test } from "vitest";
import { hashInventoryManifest, type InventoryManifest } from "../../src/lib/leases/inventory-manifest";

const manifest: InventoryManifest = {
  leaseId: "lease-1",
  part: "entrada",
  items: [
    { space: "cocina", note: "Horno con una marca", sha256: "b".repeat(64) },
    { space: "sala", note: null, sha256: "a".repeat(64) },
  ],
};

describe("hashInventoryManifest", () => {
  test("returns a hex SHA-256", () => {
    expect(hashInventoryManifest(manifest)).toMatch(/^[0-9a-f]{64}$/);
  });

  test("does not depend on the order of the items", () => {
    expect(hashInventoryManifest({ ...manifest, items: [...manifest.items].reverse() })).toBe(hashInventoryManifest(manifest));
  });

  test("changes when a photo, a note or the part changes", () => {
    const original = hashInventoryManifest(manifest);
    const [first, second] = manifest.items;

    if (!first || !second) {
      throw new Error("The manifest needs two items");
    }

    expect(hashInventoryManifest({ ...manifest, items: [{ ...first, sha256: "c".repeat(64) }, second] })).not.toBe(original);
    expect(hashInventoryManifest({ ...manifest, items: [{ ...first, note: "Otra nota" }, second] })).not.toBe(original);
    expect(hashInventoryManifest({ ...manifest, part: "anexos_entrada" })).not.toBe(original);
  });

  test("is different for each lease even with no items", () => {
    const empty = { part: "anexos_entrada" as const, items: [] };

    expect(hashInventoryManifest({ ...empty, leaseId: "lease-1" })).not.toBe(hashInventoryManifest({ ...empty, leaseId: "lease-2" }));
  });
});
