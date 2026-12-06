export type LeaseRole = "host" | "tenant";

export type LeaseParties = { hostId: string; tenantId: string | null };

export function roleInLease(userId: string, lease: LeaseParties): LeaseRole | null {
  if (lease.hostId === userId) {
    return "host";
  }

  if (lease.tenantId === userId) {
    return "tenant";
  }

  return null;
}
