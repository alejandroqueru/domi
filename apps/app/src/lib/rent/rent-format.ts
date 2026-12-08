const MONTH_NAMES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

export function monthParts(month: string): { year: number; monthIndex: number } {
  const [yearText, monthText] = month.split("-");

  return {
    year: Number(yearText),
    monthIndex: Number(monthText) - 1,
  };
}

export function monthTitle(month: string): string {
  const { monthIndex } = monthParts(month);
  const name = MONTH_NAMES[monthIndex] ?? month;

  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function monthHeading(month: string): string {
  return `Alquiler de ${monthTitle(month).toLowerCase()}`;
}

function parseCalendarDate(value: string): Date {
  if (value.includes("T")) {
    return new Date(value);
  }

  return new Date(`${value}T12:00:00.000Z`);
}

export function formatDueShort(dueDate: string): string {
  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(parseCalendarDate(dueDate));
}

export function formatDueLong(dueDate: string): string {
  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseCalendarDate(dueDate));
}

export function formatLeaseDate(value: string): string {
  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseCalendarDate(value));
}

export function formatLeaseDateRange(startDate: string, endDate: string): string {
  return `${formatLeaseDate(startDate)} → ${formatLeaseDate(endDate)}`;
}

export function rentPath(leaseId: string): string {
  return `/alquiler/${leaseId}/renta`;
}

export function rentMonthPath(leaseId: string, month: string): string {
  return `/alquiler/${leaseId}/renta/${month}`;
}
