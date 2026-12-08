export type DepositPhase = "insufficient" | "ready" | "signing" | "confirmed";

const CONFIRMED_STATUSES = new Set([
  "depositado",
  "activo",
  "en_revision_entrada",
  "en_reclamo",
  "finalizado",
  "liberado",
]);

type DepositPhaseInput = {
  status: string;
  depositAmount: number;
  availableBalance: number;
  signing: boolean;
};

export function depositPhase(input: DepositPhaseInput): DepositPhase {
  if (CONFIRMED_STATUSES.has(input.status)) {
    return "confirmed";
  }

  if (input.signing) {
    return "signing";
  }

  if (input.availableBalance < input.depositAmount) {
    return "insufficient";
  }

  return "ready";
}

export function depositPath(leaseId: string): string {
  return `/alquiler/${leaseId}/deposito`;
}
