import { createHash } from "node:crypto";
import { canonicalJson } from "../canonical-json";

export type ManifestItem = { space: string; note: string | null; sha256: string };

export type InventoryManifest = {
  leaseId: string;
  part: "entrada" | "anexos_entrada";
  items: ManifestItem[];
};

export function hashInventoryManifest(manifest: InventoryManifest): string {
  const items = [...manifest.items].sort((first, second) => first.sha256.localeCompare(second.sha256));

  return createHash("sha256")
    .update(canonicalJson({ ...manifest, items }))
    .digest("hex");
}
