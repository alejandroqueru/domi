import type { SettlementView } from "@/lib/settlement/settlement-types";

export function hasPartySigned(role: "host" | "tenant", settlement: SettlementView): boolean {
  return role === "host" ? settlement.landlordSigned : settlement.tenantSigned;
}

export function canSignSettlement(
  role: "host" | "tenant",
  settlement: SettlementView,
  now: Date,
): boolean {
  if (settlement.released || settlement.mediationRequested || hasPartySigned(role, settlement)) {
    return false;
  }

  return now < new Date(settlement.expiresAt);
}

export function canRequestSettlementMediation(
  role: "host" | "tenant",
  settlement: SettlementView,
  now: Date,
): boolean {
  if (settlement.released || settlement.mediationRequested || !hasPartySigned(role, settlement)) {
    return false;
  }

  return now >= new Date(settlement.expiresAt);
}
