import { addPeriods, type TimeScale } from "@domi/domain";
import type { Lease } from "../../db/lease-store";

export function reviewDeadline(lease: Lease, scale: TimeScale): Date | null {
  return lease.keysDeliveredAt ? addPeriods(lease.keysDeliveredAt, lease.reviewPeriodDays, scale) : null;
}
