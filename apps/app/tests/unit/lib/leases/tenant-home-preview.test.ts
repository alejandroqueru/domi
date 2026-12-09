import { describe, expect, test } from "vitest";
import {
  isPendingHomeClaim,
  pickRentPreviewMonths,
} from "@/lib/leases/tenant-home";
import type { RentMonthView } from "@/lib/leases/types";

const months: RentMonthView[] = [
  { month: "2026-01", dueDate: "2026-01-05", amount: 1, status: "pagada_a_tiempo", lateFee: null },
  { month: "2026-02", dueDate: "2026-02-05", amount: 1, status: "pagada_a_tiempo", lateFee: null },
  { month: "2026-03", dueDate: "2026-03-05", amount: 1, status: "vencida", lateFee: null },
  { month: "2026-04", dueDate: "2026-04-05", amount: 1, status: "pendiente", lateFee: null },
  { month: "2026-05", dueDate: "2026-05-05", amount: 1, status: "pendiente", lateFee: null },
  { month: "2026-06", dueDate: "2026-06-05", amount: 1, status: "pendiente", lateFee: null },
  { month: "2026-07", dueDate: "2026-07-05", amount: 1, status: "pendiente", lateFee: null },
  { month: "2026-08", dueDate: "2026-08-05", amount: 1, status: "pendiente", lateFee: null },
];

describe("pickRentPreviewMonths", () => {
  test("starts at the next open month and keeps a short window", () => {
    const preview = pickRentPreviewMonths(months, months[2] ?? null, 6);

    expect(preview.map((month) => month.month)).toEqual([
      "2026-03",
      "2026-04",
      "2026-05",
      "2026-06",
      "2026-07",
      "2026-08",
    ]);
  });

  test("falls back to the start of the list when nothing is open", () => {
    const paid = months.slice(0, 2);
    const preview = pickRentPreviewMonths(paid, null, 6);

    expect(preview.map((month) => month.month)).toEqual(["2026-01", "2026-02"]);
  });
});

describe("isPendingHomeClaim", () => {
  test("treats open mediation and payment states as pending", () => {
    expect(isPendingHomeClaim("abierto")).toBe(true);
    expect(isPendingHomeClaim("en_mediacion")).toBe(true);
    expect(isPendingHomeClaim("pendiente_pago")).toBe(true);
    expect(isPendingHomeClaim("resuelto")).toBe(false);
    expect(isPendingHomeClaim("aceptado")).toBe(false);
  });
});
