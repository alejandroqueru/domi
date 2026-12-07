import type { Context } from "hono";
import { z } from "zod";
import { PHOTO_TYPES } from "../uploads";

const MAX_SPACE_LENGTH = 60;
const MAX_NOTE_LENGTH = 500;

const fields = z.object({
  space: z.string().trim().min(1).max(MAX_SPACE_LENGTH),
  note: z.string().trim().max(MAX_NOTE_LENGTH).optional(),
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
