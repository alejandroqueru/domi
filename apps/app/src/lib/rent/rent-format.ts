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

export function formatDueShort(dueDate: string): string {
  const date = new Date(`${dueDate}T12:00:00.000Z`);

  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export function formatDueLong(dueDate: string): string {
  const date = new Date(`${dueDate}T12:00:00.000Z`);

  return new Intl.DateTimeFormat("es-CR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function rentPath(leaseId: string): string {
  return `/alquiler/${leaseId}/renta`;
}

export function rentMonthPath(leaseId: string, month: string): string {
  return `/alquiler/${leaseId}/renta/${month}`;
}
