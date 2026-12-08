export function mediationPath(): string {
  return "/mediacion";
}

export function mediationClaimPath(claimId: string): string {
  return `/mediacion/reclamos/${claimId}`;
}
