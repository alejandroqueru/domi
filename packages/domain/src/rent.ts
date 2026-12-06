import { type Check, failed, passed } from "./check";
import { addPeriods, hasPassed } from "./deadlines";

export const RENT_MONTH_STATUSES = [
  "pendiente",
  "pagada_a_tiempo",
  "pagada_con_atraso",
  "pendiente_confirmacion",
  "vencida",
] as const;

export type RentMonthStatus = (typeof RENT_MONTH_STATUSES)[number];

export type RentPayment = { paidAt: Date; isConfirmed: boolean };

export type RentMonth = { dueDate: Date; graceDays: number; payment: RentPayment | null };

export type RentPaymentFacts = { amount: number; landlord: string; month: string };

export type RentPaymentRejection = "wrong_amount" | "wrong_destination" | "wrong_month";

export type ExternalPaymentSource = "landlord" | "platform_decision" | "tenant";

export function rentDueDate(year: number, month: number, paymentDay: number): Date {
  const lastDayOfMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return new Date(Date.UTC(year, month - 1, Math.min(paymentDay, lastDayOfMonth)));
}

function onTimeDeadline(month: RentMonth): Date {
  return addPeriods(month.dueDate, month.graceDays + 1, "days");
}

export function rentMonthStatus(month: RentMonth, now: Date): RentMonthStatus {
  const deadline = onTimeDeadline(month);

  if (!month.payment) {
    return hasPassed(deadline, now) ? "vencida" : "pendiente";
  }

  if (!month.payment.isConfirmed) {
    return "pendiente_confirmacion";
  }

  return hasPassed(deadline, month.payment.paidAt) ? "pagada_con_atraso" : "pagada_a_tiempo";
}

export function verifyRentPayment(expected: RentPaymentFacts, actual: RentPaymentFacts): Check<RentPaymentRejection> {
  if (actual.amount !== expected.amount) {
    return failed("wrong_amount");
  }

  if (actual.landlord !== expected.landlord) {
    return failed("wrong_destination");
  }

  if (actual.month !== expected.month) {
    return failed("wrong_month");
  }

  return passed;
}

export function canRegisterExternalPayment(source: ExternalPaymentSource): boolean {
  return source === "landlord" || source === "platform_decision";
}
