export type ClaimAction =
  | "accept_delivery"
  | "dispute"
  | "discount"
  | "pay"
  | "confirm_payment";

type ClaimActionInput = {
  role: "host" | "tenant";
  type: string;
  status: string;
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

  if (LEASE_CLAIM_TYPES.has(input.type) && input.role === "tenant") {
    return ["dispute", "discount", "pay"];
  }

  return [];
}
