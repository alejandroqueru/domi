import { Hono } from "hono";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { runWorker } from "../../worker/run-worker";
import { readJson } from "../request";

const MINUTES_PER_YEAR = 366 * 24 * 60;
const MILLISECONDS_PER_MINUTE = 60_000;
const advanceRequest = z.object({ minutes: z.number().int().positive().max(MINUTES_PER_YEAR) });

export function createTestModeRoutes(deps: AppDeps) {
  return new Hono<{ Variables: UserVariables }>()
    .get("/clock", (context) => context.json({ testMode: deps.testClock !== null, timeScale: deps.timeScale, now: deps.now() }))
    .post("/advance", requireUser(deps), async (context) => {
      const clock = deps.testClock;

      if (!clock) {
        return context.json({ error: "test_mode_off" }, 404);
      }

      const parsed = advanceRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_minutes" }, 400);
      }

      const now = await clock.advance(parsed.data.minutes * MILLISECONDS_PER_MINUTE);

      return context.json({ now, worker: await runWorker(deps) });
    });
}
