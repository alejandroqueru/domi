import { hasPassed } from "@domi/domain";
import { type Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { InventoryItem } from "../../db/inventory-store";
import type { Lease } from "../../db/lease-store";
import type { AppDeps } from "../../deps";
import { hashInventoryManifest } from "../../lib/leases/inventory-manifest";
import { EVIDENCE_BUCKET, planFile, storeFile } from "../../lib/supabase/evidence-storage";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { isUuid } from "../request";
import { MAX_PHOTO_BYTES } from "../uploads";
import { inventoryPhotoBody, readInventoryPhoto } from "./inventory-photo";
import { leaseViewFor } from "./lease-access";
import { pendingResponse } from "./pending-response";
import { reviewDeadline } from "./review-deadline";

function manifestItems(items: InventoryItem[]) {
  return items.map((item) => ({ space: item.space, note: item.note, sha256: item.sha256 }));
}

export function createLeaseEntryRoutes(deps: AppDeps) {
  async function itemsResponse(items: InventoryItem[]) {
    const urls = await deps.files.signUrls(
      EVIDENCE_BUCKET,
      items.map((item) => item.storagePath),
    );

    return items.map((item, index) => ({
      id: item.id,
      space: item.space,
      note: item.note,
      sha256: item.sha256,
      uploadedAt: item.uploadedAt,
      url: urls[index] ?? "",
    }));
  }

  async function addPhoto(context: Context<{ Variables: UserVariables }>, lease: Lease, isAnnex: boolean) {
    const photo = await readInventoryPhoto(context);

    if (typeof photo === "string") {
      return context.json({ error: photo }, photo === "photo_type_not_supported" ? 415 : 400);
    }

    const file = { kind: "inventory" as const, folderId: lease.id, bytes: photo.bytes, contentType: photo.contentType };

    if (await deps.inventory.hasFile(lease.id, planFile(file).storagePath)) {
      return context.json({ error: "photo_already_added" }, 409);
    }

    const stored = await storeFile(file, { upload: deps.files.upload, now: deps.now });
    const item = await deps.inventory.add({
      leaseId: lease.id,
      uploadedBy: context.get("user").id,
      space: photo.space,
      note: photo.note,
      storagePath: stored.storagePath,
      sha256: stored.sha256,
      isAnnex,
    });
    const [response] = await itemsResponse([item]);

    return context.json(response, 201);
  }

  const photoLimit = bodyLimit({ maxSize: MAX_PHOTO_BYTES, onError: (context) => context.json({ error: "photo_too_large" }, 413) });

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .get("/:id/inventory", async (context) => {
      const view = await leaseViewFor(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      const [entry, annexes] = await Promise.all([deps.inventory.listEntry(view.lease.id), deps.inventory.listAnnexes(view.lease.id)]);

      return context.json({
        entry: await itemsResponse(entry),
        annexes: await itemsResponse(annexes),
        reviewDeadline: reviewDeadline(view.lease, deps.timeScale),
      });
    })
    .post("/:id/inventory", photoLimit, inventoryPhotoBody, async (context) => {
      const view = await leaseViewFor(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host_uploads_inventory" }, 403);
      }

      if (view.lease.entryInventoryHash) {
        return context.json({ error: "inventory_closed" }, 409);
      }

      if (view.lease.status !== "depositado") {
        return context.json({ error: "not_deposited" }, 409);
      }

      return addPhoto(context, view.lease, false);
    })
    .delete("/:id/inventory/:itemId", async (context) => {
      const view = await leaseViewFor(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host_uploads_inventory" }, 403);
      }

      if (view.lease.entryInventoryHash) {
        return context.json({ error: "inventory_closed" }, 409);
      }

      if (view.lease.status !== "depositado") {
        return context.json({ error: "not_deposited" }, 409);
      }

      const itemId = context.req.param("itemId");

      if (!isUuid(itemId)) {
        return context.json({ error: "item_not_found" }, 404);
      }

      const removed = await deps.inventory.removeEntryItem(view.lease.id, itemId);

      if (!removed) {
        return context.json({ error: "item_not_found" }, 404);
      }

      return context.json({ ok: true });
    })
    .post("/:id/keys", async (context) => {
      const user = context.get("user");
      const view = await leaseViewFor(deps, context.req.param("id"), user.id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host_delivers_keys" }, 403);
      }

      const { lease } = view;

      if (lease.status !== "depositado") {
        return context.json({ error: "not_deposited" }, 409);
      }

      const entry = await deps.inventory.listEntry(lease.id);

      if (entry.length === 0) {
        return context.json({ error: "inventory_empty" }, 409);
      }

      const manifestHash = lease.entryInventoryHash ?? hashInventoryManifest({ leaseId: lease.id, part: "entrada", items: manifestItems(entry) });
      await deps.leases.closeEntryInventory(lease.id, manifestHash);

      const transaction = await deps.chain.lease.buildEvidence({ leaseId: lease.id, by: user.walletAddress, kind: "InventoryIn", hash: manifestHash });
      const pending = await deps.pendingTransactions.replace({ leaseId: lease.id, signerId: user.id, kind: "deliver_keys", transaction });

      return context.json(pendingResponse(pending), 201);
    })
    .post("/:id/inventory/annexes", photoLimit, inventoryPhotoBody, async (context) => {
      const view = await leaseViewFor(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "tenant") {
        return context.json({ error: "only_tenant_adds_annexes" }, 403);
      }

      const deadline = reviewDeadline(view.lease, deps.timeScale);

      if (view.lease.status !== "en_revision_entrada" || !deadline || hasPassed(deadline, deps.now())) {
        return context.json({ error: "outside_review_period" }, 409);
      }

      return addPhoto(context, view.lease, true);
    })
    .post("/:id/entry-review/confirm", async (context) => {
      const user = context.get("user");
      const view = await leaseViewFor(deps, context.req.param("id"), user.id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "tenant") {
        return context.json({ error: "only_tenant_confirms_entry" }, 403);
      }

      const { lease } = view;

      if (lease.status !== "en_revision_entrada") {
        return context.json({ error: "not_in_review" }, 409);
      }

      if (await deps.claims.findOpenDelivery(lease.id)) {
        return context.json({ error: "claim_open" }, 409);
      }

      const annexes = await deps.inventory.listAnnexes(lease.id);
      const hash = hashInventoryManifest({ leaseId: lease.id, part: "anexos_entrada", items: manifestItems(annexes) });
      const transaction = await deps.chain.lease.buildEvidence({ leaseId: lease.id, by: user.walletAddress, kind: "InventoryIn", hash });
      const pending = await deps.pendingTransactions.replace({ leaseId: lease.id, signerId: user.id, kind: "confirm_entry", transaction });

      return context.json(pendingResponse(pending), 201);
    });
}
