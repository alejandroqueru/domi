import type { HonoRequest } from "hono";
import { z } from "zod";

const uuid = z.uuid();

export async function readJson(request: HonoRequest): Promise<unknown> {
  return request.json().catch(() => null);
}

export function isUuid(value: string): boolean {
  return uuid.safeParse(value).success;
}
