export function claimsPath(leaseId: string): string {
  return `/alquiler/${leaseId}/reclamos`;
}

export function claimPath(claimId: string): string {
  return `/reclamos/${claimId}`;
}
