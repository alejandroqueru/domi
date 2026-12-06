import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { PROPERTY_PHOTOS_BUCKET, planFile, storeFile } from "../../lib/supabase/evidence-storage";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { isUuid, readJson } from "../request";
import { propertyResponse } from "./property-response";

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];

const requiredText = z.string().trim().min(1);

const propertyRequest = z.object({
  name: requiredText,
  province: requiredText,
  canton: requiredText,
  district: requiredText,
  addressLine: requiredText.nullable().default(null),
});

const photoOrderRequest = z.object({ photoIds: z.array(z.uuid()) });

export function createPropertyRoutes(deps: AppDeps) {
  async function findOwnProperty(id: string, hostId: string) {
    if (!isUuid(id)) {
      return null;
    }

    const property = await deps.properties.findById(id);

    return property?.hostId === hostId ? property : null;
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .post("/", async (context) => {
      const parsed = propertyRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_property" }, 400);
      }

      const property = await deps.properties.create(context.get("user").id, parsed.data);

      return context.json(await propertyResponse(property, deps.files.signUrls), 201);
    })
    .get("/", async (context) => {
      const properties = await deps.properties.listByHost(context.get("user").id);

      return context.json(await Promise.all(properties.map((property) => propertyResponse(property, deps.files.signUrls))));
    })
    .get("/:id", async (context) => {
      const property = await findOwnProperty(context.req.param("id"), context.get("user").id);

      if (!property) {
        return context.json({ error: "property_not_found" }, 404);
      }

      return context.json(await propertyResponse(property, deps.files.signUrls));
    })
    .patch("/:id", async (context) => {
      const property = await findOwnProperty(context.req.param("id"), context.get("user").id);

      if (!property) {
        return context.json({ error: "property_not_found" }, 404);
      }

      const parsed = propertyRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_property" }, 400);
      }

      const updated = await deps.properties.update(property.id, parsed.data);

      return context.json(await propertyResponse(updated, deps.files.signUrls));
    })
    .post(
      "/:id/photos",
      bodyLimit({ maxSize: MAX_PHOTO_BYTES, onError: (context) => context.json({ error: "photo_too_large" }, 413) }),
      async (context) => {
        const property = await findOwnProperty(context.req.param("id"), context.get("user").id);

        if (!property) {
          return context.json({ error: "property_not_found" }, 404);
        }

        const body = await context.req.parseBody();
        const file = body.file;

        if (!(file instanceof File) || file.size === 0) {
          return context.json({ error: "photo_missing" }, 400);
        }

        if (!PHOTO_TYPES.includes(file.type)) {
          return context.json({ error: "photo_type_not_supported" }, 415);
        }

        const photoFile = {
          kind: "property-photo" as const,
          folderId: property.id,
          bytes: new Uint8Array(await file.arrayBuffer()),
          contentType: file.type,
        };

        if (await deps.properties.hasPhoto(property.id, planFile(photoFile).storagePath)) {
          return context.json({ error: "photo_already_added" }, 409);
        }

        const stored = await storeFile(photoFile, { upload: deps.files.upload, now: deps.now });
        const photo = await deps.properties.addPhoto(property.id, stored.storagePath);
        const [url] = await deps.files.signUrls(PROPERTY_PHOTOS_BUCKET, [photo.storagePath]);

        return context.json({ id: photo.id, position: photo.position, url: url ?? "" }, 201);
      },
    )
    .put("/:id/photos/order", async (context) => {
      const property = await findOwnProperty(context.req.param("id"), context.get("user").id);

      if (!property) {
        return context.json({ error: "property_not_found" }, 404);
      }

      const parsed = photoOrderRequest.safeParse(await readJson(context.req));
      const isReordered = parsed.success && (await deps.properties.reorderPhotos(property.id, parsed.data.photoIds));

      if (!isReordered) {
        return context.json({ error: "invalid_photo_order" }, 400);
      }

      const reordered = await deps.properties.findById(property.id);

      if (!reordered) {
        throw new Error(`Property ${property.id} disappeared while reordering photos`);
      }

      return context.json(await propertyResponse(reordered, deps.files.signUrls));
    });
}
