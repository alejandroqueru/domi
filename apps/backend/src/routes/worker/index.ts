import { timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import type { AppDeps } from "../../deps";
import { runWorker } from "../../worker/run-worker";

function isCronRequest(header: string | undefined, secret: string): boolean {
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header ?? "");

  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function createWorkerRoutes(deps: AppDeps) {
  return new Hono().get("/run", async (context) => {
    if (!isCronRequest(context.req.header("authorization"), deps.cronSecret)) {
      return context.json({ error: "unauthorized" }, 401);
    }

    return context.json(await runWorker(deps));
  });
}
