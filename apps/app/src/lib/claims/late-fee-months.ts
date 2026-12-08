import type { RentMonthSummary } from "@/lib/rent/rent-types";

export function lateFeeMonths(months: RentMonthSummary[]): RentMonthSummary[] {
  return months.filter((month) => (month.lateFee ?? 0) > 0);
}
