export type ClaimAction =
  | "accept_delivery"
  | "acknowledge"
  | "dispute"
  | "discount"
  | "pay"
  | "confirm_payment";

type ClaimActionInput = {
  role: "host" | "tenant";
  type: string;
  status: string;
  openedByRole?: "host" | "tenant";
};

const LEASE_CLAIM_TYPES = new Set(["arreglo", "multa_atraso"]);

export function availableClaimActions(input: ClaimActionInput): ClaimAction[] {
  if (input.status === "pagado_pendiente_confirmacion" && input.role === "host" && LEASE_CLAIM_TYPES.has(input.type)) {
    return ["confirm_payment"];
  }

  if (input.status !== "abierto") {
    return [];
  }

  if (input.type === "entrega" && input.role === "host") {
    return ["accept_delivery", "dispute"];
  }

  if (input.type === "reporte" && input.openedByRole && input.role !== input.openedByRole) {
    return ["acknowledge", "dispute"];
  }

  if (LEASE_CLAIM_TYPES.has(input.type) && input.role === "tenant") {
    return ["dispute", "discount", "pay"];
  }

  return [];
}
