import { checkInvitationUsable } from "@domi/domain";
import { Hono } from "hono";
import type { AppDeps } from "../../deps";
import { hashInvitationToken } from "../../lib/invitations/token";
import { requireUser } from "../../middleware/require-user";
import { propertyResponse } from "../properties/property-response";
import { propertyOfLease } from "../leases/lease-access";
import { leaseTermsResponse } from "../leases/lease-response";

export function createInvitationRoutes(deps: AppDeps) {
  return new Hono()
    .get("/:token", async (context) => {
      const invitation = await deps.invitations.findByTokenHash(hashInvitationToken(context.req.param("token")));

      if (!invitation) {
        return context.json({ error: "invitation_not_found" }, 404);
      }

      const usable = checkInvitationUsable(invitation, deps.now());

      if (!usable.ok) {
        return context.json({ error: usable.reason }, 410);
      }

      const lease = await deps.leases.findById(invitation.leaseId);

      if (!lease) {
        throw new Error(`Invitation points to missing lease ${invitation.leaseId}`);
      }

      if (lease.tenantId) {
        return context.json({ error: "lease_has_tenant" }, 410);
      }

      const property = await propertyOfLease(deps, lease);

      return context.json({
        expiresAt: invitation.expiresAt,
        lease: leaseTermsResponse(lease),
        property: await propertyResponse(property, deps.files.signUrls),
      });
    })
    .post("/:token/accept", requireUser(deps), async (context) => {
      const tokenHash = hashInvitationToken(context.req.param("token"));
      const result = await deps.invitations.accept(tokenHash, context.get("user").id, deps.now());

      if (!result.ok && result.reason === "not_found") {
        return context.json({ error: "invitation_not_found" }, 404);
      }

      if (!result.ok) {
        return context.json({ error: result.reason }, 409);
      }

      return context.json({ leaseId: result.leaseId });
    });
}
