import { CLOSED_STATUSES, type LeaseStatus } from "./lease-status";

export function canStartLease(existingLeaseStatuses: readonly LeaseStatus[]): boolean {
  return existingLeaseStatuses.every((status) => CLOSED_STATUSES.includes(status));
}
