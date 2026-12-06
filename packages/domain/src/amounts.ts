export function isPositiveAmount(amount: number): boolean {
  return Number.isSafeInteger(amount) && amount > 0;
}

export function isNonNegativeAmount(amount: number): boolean {
  return Number.isSafeInteger(amount) && amount >= 0;
}

export function sum(amounts: readonly number[]): number {
  return amounts.reduce((total, amount) => total + amount, 0);
}
