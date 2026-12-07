import { eq, sql } from "drizzle-orm";
import type { Executor } from "./client";
import { testClock } from "./schema";

const CLOCK_ID = 1;

export function createTestClockStore(db: Executor) {
  return {
    async offset(): Promise<number> {
      const [row] = await db.select({ offsetMs: testClock.offsetMs }).from(testClock).where(eq(testClock.id, CLOCK_ID));

      return row?.offsetMs ?? 0;
    },

    async advance(milliseconds: number, at: Date): Promise<number> {
      const [row] = await db
        .insert(testClock)
        .values({ id: CLOCK_ID, offsetMs: milliseconds, updatedAt: at })
        .onConflictDoUpdate({ target: testClock.id, set: { offsetMs: sql`${testClock.offsetMs} + ${milliseconds}`, updatedAt: at } })
        .returning({ offsetMs: testClock.offsetMs });

      if (!row) {
        throw new Error("The test clock was not saved");
      }

      return row.offsetMs;
    },
  };
}

export type TestClockStore = ReturnType<typeof createTestClockStore>;
