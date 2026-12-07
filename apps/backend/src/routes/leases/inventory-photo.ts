import { zValidator } from "@hono/zod-validator";
import type { Context } from "hono";
import { z } from "zod";
import { inventoryPhotoForm } from "../form-fields";
import { PHOTO_TYPES } from "../uploads";

const MAX_SPACE_LENGTH = 60;
const MAX_NOTE_LENGTH = 500;

const fields = z.object({
  space: z.string().trim().min(1).max(MAX_SPACE_LENGTH),
  note: z.string().trim().max(MAX_NOTE_LENGTH).optional(),
});

export const inventoryPhotoBody = zValidator("form", inventoryPhotoForm, (result, context) => {
  if (!result.success) {
    const fileIsWrong = result.error.issues.some((issue) => issue.path[0] === "file");

    return context.json({ error: fileIsWrong ? "photo_missing" : "invalid_space" }, 400);
  }
});

export type InventoryPhoto = { bytes: Uint8Array; contentType: string; space: string; note: string | null };

export type InventoryPhotoError = "photo_missing" | "photo_type_not_supported" | "invalid_space";

export async function readInventoryPhoto(context: Context): Promise<InventoryPhoto | InventoryPhotoError> {
  const body = await context.req.parseBody();
  const file = body.file;

  if (!(file instanceof File) || file.size === 0) {
    return "photo_missing";
  }

  if (!PHOTO_TYPES.includes(file.type)) {
    return "photo_type_not_supported";
  }

  const parsed = fields.safeParse({ space: body.space, note: body.note });

  if (!parsed.success) {
    return "invalid_space";
  }

  return {
    bytes: new Uint8Array(await file.arrayBuffer()),
    contentType: file.type,
    space: parsed.data.space,
    note: parsed.data.note || null,
  };
}
