import { describe, expect, test } from "vitest";
import { hashClaimDecision, hashClaimEvidence } from "../../src/lib/claims/claim-hashes";

const evidence = { claimId: "claim-1", description: "No me entregaron las llaves", sha256s: ["b".repeat(64), "a".repeat(64)] };
const decision = { claimId: "claim-1", decidedFor: "tenant" as const, summary: "La puerta estaba cerrada con candado." };

describe("hashClaimEvidence", () => {
  test("is the same whatever the order of the files", () => {
    expect(hashClaimEvidence({ ...evidence, sha256s: [...evidence.sha256s].reverse() })).toBe(hashClaimEvidence(evidence));
  });

  test("changes when the description or a file changes", () => {
    expect(hashClaimEvidence({ ...evidence, description: "Otra cosa" })).not.toBe(hashClaimEvidence(evidence));
    expect(hashClaimEvidence({ ...evidence, sha256s: ["c".repeat(64)] })).not.toBe(hashClaimEvidence(evidence));
  });
});

describe("hashClaimDecision", () => {
  test("returns a hex SHA-256 that depends on who wins and why", () => {
    expect(hashClaimDecision(decision)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashClaimDecision({ ...decision, decidedFor: "landlord" })).not.toBe(hashClaimDecision(decision));
    expect(hashClaimDecision({ ...decision, summary: "Otro motivo" })).not.toBe(hashClaimDecision(decision));
  });
});
