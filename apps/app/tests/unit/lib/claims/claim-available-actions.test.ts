import { describe, expect, test } from "vitest";
import { availableClaimActions } from "@/lib/claims/claim-available-actions";

describe("availableClaimActions", () => {
  test("lets the host accept or dispute an open delivery claim", () => {
    expect(
      availableClaimActions({ role: "host", type: "entrega", status: "abierto" }),
    ).toEqual(["accept_delivery", "dispute"]);
  });

  test("lets the tenant dispute, discount or pay an open lease claim", () => {
    expect(
      availableClaimActions({ role: "tenant", type: "arreglo", status: "abierto" }),
    ).toEqual(["dispute", "discount", "pay"]);
    expect(
      availableClaimActions({ role: "tenant", type: "multa_atraso", status: "abierto" }),
    ).toEqual(["dispute", "discount", "pay"]);
  });

  test("lets the host confirm a claim payment awaiting review", () => {
    expect(
      availableClaimActions({
        role: "host",
        type: "arreglo",
        status: "pagado_pendiente_confirmacion",
      }),
    ).toEqual(["confirm_payment"]);
  });

  test("hides actions while a claim is in mediation or resolved", () => {
    expect(
      availableClaimActions({ role: "tenant", type: "arreglo", status: "en_mediacion" }),
    ).toEqual([]);
    expect(
      availableClaimActions({ role: "host", type: "entrega", status: "resuelto" }),
    ).toEqual([]);
  });

  test("hides actions for the party that cannot respond", () => {
    expect(
      availableClaimActions({ role: "tenant", type: "entrega", status: "abierto" }),
    ).toEqual([]);
    expect(
      availableClaimActions({ role: "host", type: "arreglo", status: "abierto" }),
    ).toEqual([]);
  });
});
