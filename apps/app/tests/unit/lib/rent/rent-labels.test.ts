import { describe, expect, test } from "vitest";
import { rentCalendarBadge, rentStatusLabel } from "@/lib/rent/rent-labels";

describe("rentStatusLabel", () => {
  test("maps paid statuses to Pagado", () => {
    expect(rentStatusLabel("pagada_a_tiempo")).toBe("Pagado");
    expect(rentStatusLabel("pagada_con_atraso")).toBe("Pagado");
  });

  test("maps pending confirmation to En revisión", () => {
    expect(rentStatusLabel("pendiente_confirmacion")).toBe("En revisión");
  });

  test("maps overdue to Vencido", () => {
    expect(rentStatusLabel("vencida")).toBe("Vencido");
  });
});

describe("rentCalendarBadge", () => {
  test("marks months outside the lease as Sin cuota", () => {
    expect(
      rentCalendarBadge({
        inLease: false,
        status: "pendiente",
        dueDate: "2027-01-01",
        now: new Date("2027-06-15T12:00:00.000Z"),
      }),
    ).toBe("Sin cuota");
  });

  test("marks future pending months as Programado", () => {
    expect(
      rentCalendarBadge({
        inLease: true,
        status: "pendiente",
        dueDate: "2027-08-01",
        now: new Date("2027-06-15T12:00:00.000Z"),
      }),
    ).toBe("Programado");
  });

  test("marks the current pending month as Pendiente", () => {
    expect(
      rentCalendarBadge({
        inLease: true,
        status: "pendiente",
        dueDate: "2027-06-01",
        now: new Date("2027-06-15T12:00:00.000Z"),
      }),
    ).toBe("Pendiente");
  });
});
