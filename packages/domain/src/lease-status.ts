export const LEASE_STATUSES = [
  "borrador",
  "invitado",
  "aceptado",
  "depositado",
  "en_revision_entrada",
  "activo",
  "finalizado",
  "en_reclamo",
  "liberado",
  "cancelado",
] as const;

export type LeaseStatus = (typeof LEASE_STATUSES)[number];

const allowedTransitions: Record<LeaseStatus, readonly LeaseStatus[]> = {
  borrador: ["invitado"],
  invitado: ["aceptado", "cancelado"],
  aceptado: ["depositado", "cancelado"],
  depositado: ["en_revision_entrada"],
  en_revision_entrada: ["activo", "cancelado"],
  activo: ["finalizado"],
  finalizado: ["en_reclamo", "liberado"],
  en_reclamo: ["liberado"],
  liberado: [],
  cancelado: [],
};

export const CLOSED_STATUSES: readonly LeaseStatus[] = ["liberado", "cancelado"];

export const DEPOSIT_SECURED_STATUSES: readonly LeaseStatus[] = [
  "depositado",
  "en_revision_entrada",
  "activo",
  "finalizado",
  "en_reclamo",
  "liberado",
];

export const RENT_PAYABLE_STATUSES: readonly LeaseStatus[] = ["activo", "finalizado", "en_reclamo"];

export function canTransition(from: LeaseStatus, to: LeaseStatus): boolean {
  return allowedTransitions[from].includes(to);
}

export function isDepositSecured(status: LeaseStatus): boolean {
  return DEPOSIT_SECURED_STATUSES.includes(status);
}

export function canPayRent(status: LeaseStatus): boolean {
  return RENT_PAYABLE_STATUSES.includes(status);
}
