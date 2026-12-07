import { rentDueDate } from "./rent";

const MONTHS_PER_YEAR = 12;

function yearAndMonth(value: string): { year: number; month: number } {
  const [year, month] = value.split("-").map(Number);

  if (year === undefined || month === undefined || Number.isNaN(year) || Number.isNaN(month)) {
    throw new Error(`Invalid month ${value}`);
  }

  return { year, month };
}

function monthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function leaseMonths(startDate: string, endDate: string): string[] {
  const start = yearAndMonth(startDate);
  const end = yearAndMonth(endDate);
  const months: string[] = [];

  for (let index = start.year * MONTHS_PER_YEAR + start.month - 1; index <= end.year * MONTHS_PER_YEAR + end.month - 1; index += 1) {
    months.push(monthKey(Math.floor(index / MONTHS_PER_YEAR), (index % MONTHS_PER_YEAR) + 1));
  }

  return months;
}

export function monthDueDate(month: string, paymentDay: number): Date {
  const parsed = yearAndMonth(month);

  return rentDueDate(parsed.year, parsed.month, paymentDay);
}

export function chainMonth(month: string): number {
  const parsed = yearAndMonth(month);

  return parsed.year * 100 + parsed.month;
}
