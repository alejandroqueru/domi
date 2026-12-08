import { rentCalendarBadge, type RentCalendarBadge } from "@/lib/rent/rent-labels";
import type { RentMonthSummary } from "@/lib/rent/rent-types";

export type CalendarCell = {
  month: string;
  label: string;
  dueDate: string | null;
  badge: RentCalendarBadge;
  inLease: boolean;
  amount: number | null;
};

const MONTH_LABELS = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export function buildCalendarYear(
  year: number,
  months: RentMonthSummary[],
  now: Date,
): CalendarCell[] {
  const byMonth = new Map(months.map((entry) => [entry.month, entry]));

  return MONTH_LABELS.map((label, index) => {
    const month = `${year}-${String(index + 1).padStart(2, "0")}`;
    const entry = byMonth.get(month);

    if (!entry) {
      return {
        month,
        label,
        dueDate: null,
        badge: "Sin cuota",
        inLease: false,
        amount: null,
      };
    }

    return {
      month,
      label,
      dueDate: entry.dueDate,
      badge: rentCalendarBadge({
        inLease: true,
        status: entry.status,
        dueDate: entry.dueDate,
        now,
      }),
      inLease: true,
      amount: entry.amount,
    };
  });
}

export function yearsAroundLease(startDate: string, endDate: string): number[] {
  const startYear = Number(startDate.slice(0, 4));
  const endYear = Number(endDate.slice(0, 4));
  const years: number[] = [];

  for (let year = startYear; year <= endYear; year += 1) {
    years.push(year);
  }

  return years.length > 0 ? years : [new Date().getUTCFullYear()];
}

export function pickInitialYear(months: RentMonthSummary[], now: Date): number {
  const open = months.find(
    (entry) =>
      entry.status === "pendiente" ||
      entry.status === "vencida" ||
      entry.status === "pendiente_confirmacion",
  );

  if (open) {
    return Number(open.month.slice(0, 4));
  }

  return now.getUTCFullYear();
}
