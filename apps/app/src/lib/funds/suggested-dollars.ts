import { minorUnitsToDollars } from "@/lib/money/units";

export const RAMP_MIN_DOLLARS = 20;
export const RAMP_MAX_DOLLARS = 2000;

export function suggestedRampDollars(shortfallMinorUnits: number): number {
  const dollars = Math.ceil(minorUnitsToDollars(Math.max(0, shortfallMinorUnits)));

  return Math.min(RAMP_MAX_DOLLARS, Math.max(RAMP_MIN_DOLLARS, dollars));
}
