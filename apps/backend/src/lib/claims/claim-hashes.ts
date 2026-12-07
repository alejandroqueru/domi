import { createHash } from "node:crypto";
import type { ClaimFavor } from "../../db/claim-store";
import { canonicalJson, type Json } from "../canonical-json";

export type ClaimEvidenceSummary = { claimId: string; description: string; sha256s: string[] };

export type ClaimDecisionSummary = { claimId: string; decidedFor: ClaimFavor; summary: string };

function sha256Of(value: Json): string {
  return createHash("sha256").update(canonicalJson(value)).digest("hex");
}

export function hashClaimEvidence(evidence: ClaimEvidenceSummary): string {
  return sha256Of({ ...evidence, sha256s: [...evidence.sha256s].sort() });
}

export type RentDecisionSummary = { leaseId: string; month: string; confirmed: boolean; summary: string };

export function hashRentDecision(decision: RentDecisionSummary): string {
  return sha256Of(decision);
}

export function hashClaimDecision(decision: ClaimDecisionSummary): string {
  return sha256Of(decision);
}
