import { describe, expect, test } from "vitest";
import { checkInvitationAcceptance, checkInvitationUsable, invitationExpiry } from "../src/invitations";

const createdAt = new Date("2026-12-01T12:00:00Z");
const expiresAt = new Date("2026-12-08T12:00:00Z");
const now = new Date("2026-12-03T12:00:00Z");
const openInvitation = { expiresAt, usedAt: null, revokedAt: null };
const lease = { hostId: "host-1", tenantId: null };

describe("invitationExpiry", () => {
  test("expires 7 days after creation by default", () => {
    expect(invitationExpiry(createdAt)).toEqual(expiresAt);
  });

  test("uses minutes instead of days in test mode", () => {
    expect(invitationExpiry(createdAt, "minutes")).toEqual(new Date("2026-12-01T12:07:00Z"));
  });
});

describe("checkInvitationAcceptance", () => {
  test("accepts an open invitation from someone other than the host", () => {
    expect(checkInvitationAcceptance(openInvitation, lease, "tenant-1", now)).toEqual({ ok: true });
  });

  test("rejects an expired invitation", () => {
    expect(checkInvitationAcceptance(openInvitation, lease, "tenant-1", expiresAt)).toEqual({
      ok: false,
      reason: "expired",
    });
  });

  test("rejects an invitation that was already used", () => {
    const used = { ...openInvitation, usedAt: new Date("2026-12-02T12:00:00Z") };

    expect(checkInvitationAcceptance(used, lease, "tenant-1", now)).toEqual({ ok: false, reason: "used" });
  });

  test("rejects a revoked invitation", () => {
    const revoked = { ...openInvitation, revokedAt: new Date("2026-12-02T12:00:00Z") };

    expect(checkInvitationAcceptance(revoked, lease, "tenant-1", now)).toEqual({ ok: false, reason: "revoked" });
  });

  test("rejects the host accepting their own invitation", () => {
    expect(checkInvitationAcceptance(openInvitation, lease, "host-1", now)).toEqual({
      ok: false,
      reason: "host_cannot_accept",
    });
  });

  test("rejects a lease that already has a tenant", () => {
    const taken = { hostId: "host-1", tenantId: "tenant-2" };

    expect(checkInvitationAcceptance(openInvitation, taken, "tenant-1", now)).toEqual({
      ok: false,
      reason: "lease_has_tenant",
    });
  });
});

describe("checkInvitationUsable", () => {
  test("accepts an open invitation", () => {
    expect(checkInvitationUsable(openInvitation, now)).toEqual({ ok: true });
  });

  test("rejects a revoked invitation", () => {
    const revoked = { ...openInvitation, revokedAt: new Date("2026-12-02T12:00:00Z") };

    expect(checkInvitationUsable(revoked, now)).toEqual({ ok: false, reason: "revoked" });
  });

  test("rejects a used invitation", () => {
    const used = { ...openInvitation, usedAt: new Date("2026-12-02T12:00:00Z") };

    expect(checkInvitationUsable(used, now)).toEqual({ ok: false, reason: "used" });
  });

  test("rejects an expired invitation", () => {
    expect(checkInvitationUsable(openInvitation, expiresAt)).toEqual({ ok: false, reason: "expired" });
  });
});
