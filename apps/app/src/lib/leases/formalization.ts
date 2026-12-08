import type { FormalizationLease, FormalizationPhase } from "@/lib/leases/formalization-types";

export function formalizationPhase(lease: FormalizationLease): FormalizationPhase {
  if (lease.chainAgreedAt) {
    return "agreed";
  }

  if (lease.role === "tenant" && !lease.rulesAcceptedAt) {
    return "rules";
  }

  if (lease.role === "host" && !lease.rulesAcceptedAt) {
    return "waiting_rules";
  }

  if (!lease.chainProposedAt) {
    return lease.role === "host" ? "propose" : "waiting_proposal";
  }

  return lease.role === "tenant" ? "sign" : "waiting_signature";
}

export function formalizationPath(leaseId: string): string {
  return `/alquiler/${leaseId}/formalizacion`;
}
