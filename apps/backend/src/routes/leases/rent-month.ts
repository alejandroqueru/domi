import { lateFee, leaseMonths, monthDueDate, type RentMonthStatus, rentMonthStatus } from "@domi/domain";
import type { Lease } from "../../db/lease-store";
import type { RentPaymentRow } from "../../db/rent-store";

type StoredPayment = Omit<RentPaymentRow, "receipt">;

export function isLeaseMonth(lease: Lease, month: string): boolean {
  return leaseMonths(lease.startDate, lease.endDate).includes(month);
}

export function paidStatus(lease: Lease, month: string, paidAt: Date): RentMonthStatus {
  return rentMonthStatus({ dueDate: monthDueDate(month, lease.paymentDay), graceDays: lease.lateFeeGraceDays, payment: { paidAt, isConfirmed: true } }, paidAt);
}

export function activePayment<T extends { rejectedAt: Date | null }>(payment: T | null): T | null {
  return payment && !payment.rejectedAt ? payment : null;
}

export function rentMonthView(lease: Lease, month: string, stored: StoredPayment | null, now: Date) {
  const dueDate = monthDueDate(month, lease.paymentDay);
  const payment = activePayment(stored);
  const status = payment?.status ?? rentMonthStatus({ dueDate, graceDays: lease.lateFeeGraceDays, payment: null }, now);

  return {
    month,
    dueDate,
    amount: lease.rentAmount,
    currency: lease.currency,
    status,
    lateFee: lateFee(lease.lateFee, lease.rentAmount, status),
    method: payment?.method ?? null,
    paidAt: payment?.paidAt ?? null,
    confirmedBy: payment?.confirmedBy ?? null,
    txHash: payment?.txHash ?? null,
    decisionRequested: payment?.decisionRequestedAt != null,
    lastReceiptRejected: stored?.rejectedAt != null,
    decisionSummary: stored?.decisionSummary ?? null,
  };
}
