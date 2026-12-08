import type { Claim } from "../../db/claim-store";
import { EVIDENCE_BUCKET } from "../../lib/supabase/evidence-storage";
import type { UrlSigner } from "../../lib/supabase/url-signer";

export function claimSummaryResponse(claim: Omit<Claim, "evidence">) {
  return {
    id: claim.id,
    leaseId: claim.leaseId,
    type: claim.type,
    status: claim.status,
    amount: claim.amount,
    description: claim.description,
    resolution: claim.resolution,
    decidedFor: claim.decidedFor,
    rentMonth: claim.rentMonth,
    citedInventoryItemId: claim.citedInventoryItemId,
    decisionSummary: claim.decisionSummary,
    openedAt: claim.createdAt,
    respondedAt: claim.respondedAt,
    resolvedAt: claim.resolvedAt,
  };
}

export async function claimResponse(claim: Claim, signUrls: UrlSigner) {
  const urls = await signUrls(
    EVIDENCE_BUCKET,
    claim.evidence.map((file) => file.storagePath),
  );

  return {
    ...claimSummaryResponse(claim),
    evidence: claim.evidence.map((file, index) => ({ sha256: file.sha256, isInvoice: file.isInvoice, uploadedAt: file.uploadedAt, url: urls[index] ?? "" })),
  };
}
