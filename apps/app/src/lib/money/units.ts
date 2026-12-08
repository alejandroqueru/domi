export const ASSET_SCALE = 10_000_000;

export function dollarsToMinorUnits(dollars: number): number {
  return Math.round(dollars * ASSET_SCALE);
}

export function minorUnitsToDollars(amount: number): number {
  return amount / ASSET_SCALE;
}
