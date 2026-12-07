import { Hono } from "hono";
import type { AppDeps } from "../../deps";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { claimForParty } from "./claim-access";
import { claimResponse } from "./claim-response";
import { refundDepositToTenant } from "./refund";

export function createClaimRoutes(deps: AppDeps) {
  async function answered(claimId: string) {
    const claim = await deps.claims.findById(claimId);
    const lease = claim ? await deps.leases.findById(claim.leaseId) : null;

    if (!claim || !lease) {
      throw new Error(`Claim ${claimId} disappeared after its answer`);
    }

    return { claim: await claimResponse(claim, deps.files.signUrls), leaseStatus: lease.status };
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .get("/:id", async (context) => {
      const view = await claimForParty(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      return context.json(await claimResponse(view.claim, deps.files.signUrls));
    })
    .post("/:id/accept", async (context) => {
      const view = await claimForParty(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host_answers" }, 403);
      }

      const { claim } = view;
      const isRetry = claim.status === "aceptado";

      if (claim.type !== "entrega" || (!isRetry && !(await deps.claims.markAccepted(claim.id, deps.now())))) {
        return context.json({ error: "claim_not_open" }, 409);
      }

      try {
        await refundDepositToTenant(deps, claim.leaseId);
      } catch (error) {
        console.error(`Refunding the deposit of lease ${claim.leaseId} failed`, error);

        return context.json({ error: "refund_failed" }, 502);
      }

      await deps.claims.resolve(claim.id, "devolucion_total", deps.now());

      return context.json(await answered(claim.id));
    })
    .post("/:id/dispute", async (context) => {
      const view = await claimForParty(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host_answers" }, 403);
      }

      if (!(await deps.claims.markDisputed(view.claim.id, deps.now()))) {
        return context.json({ error: "claim_not_open" }, 409);
      }

      return context.json(await answered(view.claim.id));
    });
}
