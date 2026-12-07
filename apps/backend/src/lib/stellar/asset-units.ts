const DECIMALS = 7;

export function toWholeUnits(amount: number): number {
  return Number((amount / 10 ** DECIMALS).toFixed(DECIMALS));
}

export function toSmallestUnits(amount: number): number {
  return Math.round(amount * 10 ** DECIMALS);
}
