import type { TestClockStore } from "../db/test-clock-store";
import type { TestClock } from "../deps";

export type AppClock = { now: () => Date; testClock: TestClock | null };

export function createAppClock(realNow: () => Date, store: TestClockStore | null): AppClock {
  let offsetMs = 0;
  const now = () => new Date(realNow().getTime() + offsetMs);

  if (!store) {
    return { now, testClock: null };
  }

  return {
    now,
    testClock: {
      async refresh() {
        offsetMs = await store.offset();
      },
      async advance(milliseconds) {
        offsetMs = await store.advance(milliseconds, realNow());

        return now();
      },
    },
  };
}
