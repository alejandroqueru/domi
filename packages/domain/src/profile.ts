import { CLOSED_STATUSES, type LeaseStatus } from "./lease-status";

const UNBOUND_STATUSES: readonly LeaseStatus[] = ["borrador", ...CLOSED_STATUSES];

export function canChangeWallet(leaseStatuses: readonly LeaseStatus[]): boolean {
  return leaseStatuses.every((status) => UNBOUND_STATUSES.includes(status));
}
