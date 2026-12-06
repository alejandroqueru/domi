import { checkInvitationAcceptance, type Invitation, type InvitationRejection } from "@domi/domain";
import { and, eq, isNull } from "drizzle-orm";
import type { Executor } from "./client";
import { invitations, leases } from "./schema";

export type StoredInvitation = Invitation & { leaseId: string };

export type AcceptResult = { ok: true; leaseId: string } | { ok: false; reason: InvitationRejection | "not_found" };

const invitationColumns = {
  leaseId: invitations.leaseId,
  expiresAt: invitations.expiresAt,
  usedAt: invitations.usedAt,
  revokedAt: invitations.revokedAt,
};

function isOpen() {
  return and(isNull(invitations.usedAt), isNull(invitations.revokedAt));
}

export function createInvitationStore(db: Executor) {
  return {
    async replace(leaseId: string, tokenHash: string, expiresAt: Date, now: Date): Promise<void> {
      await db.transaction(async (tx) => {
        await tx
          .update(invitations)
          .set({ revokedAt: now })
          .where(and(eq(invitations.leaseId, leaseId), isOpen()));

        await tx.insert(invitations).values({ leaseId, tokenHash, expiresAt });
      });
    },

    async revoke(leaseId: string, now: Date): Promise<boolean> {
      const revoked = await db
        .update(invitations)
        .set({ revokedAt: now })
        .where(and(eq(invitations.leaseId, leaseId), isOpen()))
        .returning({ id: invitations.id });

      return revoked.length > 0;
    },

    async openExpiry(leaseId: string): Promise<Date | null> {
      const [open] = await db
        .select({ expiresAt: invitations.expiresAt })
        .from(invitations)
        .where(and(eq(invitations.leaseId, leaseId), isOpen()));

      return open?.expiresAt ?? null;
    },

    async findByTokenHash(tokenHash: string): Promise<StoredInvitation | null> {
      const [found] = await db.select(invitationColumns).from(invitations).where(eq(invitations.tokenHash, tokenHash));

      return found ?? null;
    },

    async accept(tokenHash: string, userId: string, now: Date): Promise<AcceptResult> {
      return db.transaction(async (tx) => {
        const [invitation] = await tx
          .select({ id: invitations.id, ...invitationColumns })
          .from(invitations)
          .where(eq(invitations.tokenHash, tokenHash))
          .for("update");

        if (!invitation) {
          return { ok: false, reason: "not_found" };
        }

        const [lease] = await tx
          .select({ hostId: leases.hostId, tenantId: leases.tenantId })
          .from(leases)
          .where(eq(leases.id, invitation.leaseId))
          .for("update");

        if (!lease) {
          return { ok: false, reason: "not_found" };
        }

        const acceptance = checkInvitationAcceptance(invitation, lease, userId, now);

        if (!acceptance.ok) {
          return acceptance;
        }

        await tx.update(invitations).set({ usedAt: now, usedBy: userId }).where(eq(invitations.id, invitation.id));
        await tx.update(leases).set({ tenantId: userId }).where(eq(leases.id, invitation.leaseId));

        return { ok: true, leaseId: invitation.leaseId };
      });
    },
  };
}

export type InvitationStore = ReturnType<typeof createInvitationStore>;
