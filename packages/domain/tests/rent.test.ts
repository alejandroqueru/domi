import { describe, expect, test } from "vitest";
import { canRegisterExternalPayment, rentDueDate, rentMonthStatus, verifyRentPayment } from "../src/rent";

describe("rentDueDate", () => {
  test("falls on the payment day of the month", () => {
    expect(rentDueDate(2026, 12, 5)).toEqual(new Date("2026-12-05T00:00:00Z"));
  });

  test("moves to the last day of a shorter month", () => {
    expect(rentDueDate(2027, 2, 31)).toEqual(new Date("2027-02-28T00:00:00Z"));
  });
});

describe("rentMonthStatus", () => {
  const dueDate = new Date("2026-12-05T00:00:00Z");
  const month = { dueDate, graceDays: 2 };

  test("is pending before the deadline without a payment", () => {
    expect(rentMonthStatus({ ...month, payment: null }, new Date("2026-12-07T23:59:59Z"))).toBe("pendiente");
  });

  test("is overdue after the due day plus grace without a payment", () => {
    expect(rentMonthStatus({ ...month, payment: null }, new Date("2026-12-08T00:00:00Z"))).toBe("vencida");
  });

  test("is paid on time when paid within the grace days", () => {
    const payment = { paidAt: new Date("2026-12-07T20:00:00Z"), isConfirmed: true };

    expect(rentMonthStatus({ ...month, payment }, new Date("2026-12-20T00:00:00Z"))).toBe("pagada_a_tiempo");
  });

  test("is paid late when paid after the grace days", () => {
    const payment = { paidAt: new Date("2026-12-08T00:00:01Z"), isConfirmed: true };

    expect(rentMonthStatus({ ...month, payment }, new Date("2026-12-20T00:00:00Z"))).toBe("pagada_con_atraso");
  });

  test("waits for confirmation when an external payment is not confirmed", () => {
    const payment = { paidAt: new Date("2026-12-04T00:00:00Z"), isConfirmed: false };

    expect(rentMonthStatus({ ...month, payment }, new Date("2026-12-20T00:00:00Z"))).toBe("pendiente_confirmacion");
  });
});

describe("verifyRentPayment", () => {
  const expected = { amount: 4_500_000_000, landlord: "GLANDLORD", month: "2026-12" };

  test("accepts the agreed amount to the landlord for the right month", () => {
    expect(verifyRentPayment(expected, { ...expected })).toEqual({ ok: true });
  });

  test("rejects a different amount", () => {
    expect(verifyRentPayment(expected, { ...expected, amount: 4_000_000_000 })).toEqual({
      ok: false,
      reason: "wrong_amount",
    });
  });

  test("rejects a payment to someone other than the landlord", () => {
    expect(verifyRentPayment(expected, { ...expected, landlord: "GOTHER" })).toEqual({
      ok: false,
      reason: "wrong_destination",
    });
  });

  test("rejects a payment for another month", () => {
    expect(verifyRentPayment(expected, { ...expected, month: "2026-11" })).toEqual({
      ok: false,
      reason: "wrong_month",
    });
  });
});

describe("canRegisterExternalPayment", () => {
  test("allows the landlord's confirmation", () => {
    expect(canRegisterExternalPayment("landlord")).toBe(true);
  });

  test("allows a platform decision", () => {
    expect(canRegisterExternalPayment("platform_decision")).toBe(true);
  });

  test("rejects the tenant's word alone", () => {
    expect(canRegisterExternalPayment("tenant")).toBe(false);
  });
});
