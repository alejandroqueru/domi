export type RentCalendarBadge =
  | "Sin cuota"
  | "Pagado"
  | "Vencido"
  | "En revisión"
  | "Pendiente"
  | "Programado";

export function rentStatusLabel(status: string): string {
  if (status === "pagada_a_tiempo" || status === "pagada_con_atraso") {
    return "Pagado";
  }

  if (status === "pendiente_confirmacion") {
    return "En revisión";
  }

  if (status === "vencida") {
    return "Vencido";
  }

  if (status === "pendiente") {
    return "Pendiente";
  }

  return status;
}

type CalendarBadgeInput = {
  inLease: boolean;
  status: string;
  dueDate: string;
  now: Date;
};

export function rentCalendarBadge(input: CalendarBadgeInput): RentCalendarBadge {
  if (!input.inLease) {
    return "Sin cuota";
  }

  if (input.status === "pagada_a_tiempo" || input.status === "pagada_con_atraso") {
    return "Pagado";
  }

  if (input.status === "pendiente_confirmacion") {
    return "En revisión";
  }

  if (input.status === "vencida") {
    return "Vencido";
  }

  const due = new Date(`${input.dueDate}T12:00:00.000Z`);
  const dueMonth = due.getUTCFullYear() * 12 + due.getUTCMonth();
  const nowMonth = input.now.getUTCFullYear() * 12 + input.now.getUTCMonth();

  if (input.status === "pendiente" && dueMonth > nowMonth) {
    return "Programado";
  }

  return "Pendiente";
}

export function rentBadgeTone(badge: RentCalendarBadge): "paid" | "overdue" | "review" | "pending" | "muted" {
  if (badge === "Pagado") {
    return "paid";
  }

  if (badge === "Vencido") {
    return "overdue";
  }

  if (badge === "En revisión") {
    return "review";
  }

  if (badge === "Pendiente") {
    return "pending";
  }

  return "muted";
}
