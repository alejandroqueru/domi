import type { Claim } from "../../db/claim-store";
import { EVIDENCE_BUCKET } from "../../lib/supabase/evidence-storage";
import type { UrlSigner } from "../../lib/supabase/url-signer";

export async function claimResponse(claim: Claim, signUrls: UrlSigner) {
  const urls = await signUrls(
    EVIDENCE_BUCKET,
    claim.evidence.map((file) => file.storagePath),
  );

  return {
    id: claim.id,
    leaseId: claim.leaseId,
    type: claim.type,
    status: claim.status,
    amount: claim.amount,
    description: claim.description,
    resolution: claim.resolution,
    decidedFor: claim.decidedFor,
    decisionSummary: claim.decisionSummary,
    openedAt: claim.createdAt,
    respondedAt: claim.respondedAt,
    resolvedAt: claim.resolvedAt,
    evidence: claim.evidence.map((file, index) => ({ sha256: file.sha256, uploadedAt: file.uploadedAt, url: urls[index] ?? "" })),
  };
}
