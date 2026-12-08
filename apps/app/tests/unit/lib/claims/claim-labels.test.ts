import { describe, expect, test } from "vitest";
import { claimStatusLabel, claimTypeLabel } from "@/lib/claims/claim-labels";

describe("claimTypeLabel", () => {
  test("labels known claim types in Spanish", () => {
    expect(claimTypeLabel("arreglo")).toBe("Arreglo");
    expect(claimTypeLabel("multa_atraso")).toBe("Multa por atraso");
    expect(claimTypeLabel("entrega")).toBe("Entrega");
  });
});

describe("claimStatusLabel", () => {
  test("labels claim statuses for the UI", () => {
    expect(claimStatusLabel("abierto")).toBe("Abierto");
    expect(claimStatusLabel("aceptado")).toBe("Aceptado");
    expect(claimStatusLabel("disputado")).toBe("En mediación");
    expect(claimStatusLabel("en_mediacion")).toBe("En mediación");
    expect(claimStatusLabel("descuento_deposito")).toBe("Descuento del depósito");
    expect(claimStatusLabel("pagado_pendiente_confirmacion")).toBe("Pago en revisión");
    expect(claimStatusLabel("resuelto")).toBe("Resuelto");
  });
});

