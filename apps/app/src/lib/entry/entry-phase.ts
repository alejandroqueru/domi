export type EntryPhase =
  | "host_register"
  | "host_waiting"
  | "tenant_waiting_keys"
  | "tenant_review"
  | "tenant_claiming"
  | "tenant_claim_sent"
  | "tenant_confirmed";

type EntryPhaseInput = {
  role: "host" | "tenant";
  status: string;
  hasOpenClaim: boolean;
  claiming: boolean;
};

export function entryPhase(input: EntryPhaseInput): EntryPhase {
  if (input.status === "activo" || input.status === "en_reclamo" || input.status === "finalizado") {
    return "tenant_confirmed";
  }

  if (input.role === "host") {
    return input.status === "depositado" ? "host_register" : "host_waiting";
  }

  if (input.status === "depositado") {
    return "tenant_waiting_keys";
  }

  if (input.hasOpenClaim) {
    return "tenant_claim_sent";
  }

  if (input.claiming) {
    return "tenant_claiming";
  }

  return "tenant_review";
}

export function entryPath(leaseId: string): string {
  return `/alquiler/${leaseId}/entrada`;
}
