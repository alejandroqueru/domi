import { zValidator } from "@hono/zod-validator";
import type { z } from "zod";

export function jsonBody<Schema extends z.ZodType, Code extends string>(schema: Schema, error: Code) {
  return zValidator("json", schema, (result, context) => {
    if (!result.success) {
      return context.json({ error }, 400);
    }
  });
}

export function formBody<Schema extends z.ZodType, Code extends string>(schema: Schema, error: Code) {
  return zValidator("form", schema, (result, context) => {
    if (!result.success) {
      return context.json({ error }, 400);
    }
  });
}
