export type TimeScale = "days" | "minutes";

const MILLISECONDS_PER_PERIOD: Record<TimeScale, number> = {
  days: 24 * 60 * 60 * 1000,
  minutes: 60 * 1000,
};

export function addPeriods(start: Date, periods: number, scale: TimeScale): Date {
  return new Date(start.getTime() + periods * MILLISECONDS_PER_PERIOD[scale]);
}

export function hasPassed(deadline: Date, now: Date): boolean {
  return now.getTime() >= deadline.getTime();
}
