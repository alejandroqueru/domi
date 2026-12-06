import { invitationExpiry } from "@domi/domain";
import { Hono } from "hono";
import type { AppDeps } from "../../deps";
import { createInvitationToken } from "../../lib/invitations/token";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { leaseViewFor } from "./lease-access";

export function createLeaseInvitationRoutes(deps: AppDeps) {
  async function hostedLease(leaseId: string, userId: string) {
    const view = await leaseViewFor(deps, leaseId, userId);

    return view?.role === "host" ? view.lease : null;
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .post("/:id/invitation", async (context) => {
      const lease = await hostedLease(context.req.param("id"), context.get("user").id);

      if (!lease) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (lease.tenantId) {
        return context.json({ error: "lease_has_tenant" }, 409);
      }

      const now = deps.now();
      const { token, tokenHash } = createInvitationToken();
      const expiresAt = invitationExpiry(now);

      await deps.invitations.replace(lease.id, tokenHash, expiresAt, now);

      return context.json({ link: `${deps.appUrl}/invitacion/${token}`, expiresAt }, 201);
    })
    .delete("/:id/invitation", async (context) => {
      const lease = await hostedLease(context.req.param("id"), context.get("user").id);

      if (!lease) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (!(await deps.invitations.revoke(lease.id, deps.now()))) {
        return context.json({ error: "no_open_invitation" }, 404);
      }

      return context.json({ status: "revoked" });
    });
}
