import { Hono } from "hono";
import type { AppDeps } from "../../deps";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { prepareEscrow } from "./escrow-setup";
import { leaseViewFor } from "./lease-access";
import { pendingResponse } from "./pending-response";

export function createLeaseChainRoutes(deps: AppDeps) {
  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .post("/:id/chain/proposal", async (context) => {
      const user = context.get("user");
      const view = await leaseViewFor(deps, context.req.param("id"), user.id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host_proposes" }, 403);
      }

      const { lease } = view;

      if (lease.status !== "aceptado") {
        return context.json({ error: "rules_not_accepted" }, 409);
      }

      if (lease.chainProposedAt) {
        return context.json({ error: "already_proposed" }, 409);
      }

      const transaction = await deps.chain.lease.buildProposal(lease);
      const pending = await deps.pendingTransactions.replace({ leaseId: lease.id, signerId: user.id, kind: "propose_lease", transaction });

      return context.json(pendingResponse(pending), 201);
    })
    .post("/:id/chain/acceptance", async (context) => {
      const user = context.get("user");
      const view = await leaseViewFor(deps, context.req.param("id"), user.id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "tenant") {
        return context.json({ error: "only_tenant_accepts" }, 403);
      }

      const { lease } = view;

      if (!lease.chainProposedAt) {
        return context.json({ error: "not_proposed" }, 409);
      }

      if (lease.chainAgreedAt) {
        return context.json({ error: "already_agreed" }, 409);
      }

      const transaction = await deps.chain.lease.buildAcceptance(lease);
      const pending = await deps.pendingTransactions.replace({ leaseId: lease.id, signerId: user.id, kind: "accept_lease", transaction });

      return context.json(pendingResponse(pending), 201);
    })
    .post("/:id/deposit", async (context) => {
      const user = context.get("user");
      const view = await leaseViewFor(deps, context.req.param("id"), user.id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "tenant") {
        return context.json({ error: "only_tenant_deposits" }, 403);
      }

      const { lease } = view;

      if (!lease.chainAgreedAt) {
        return context.json({ error: "not_agreed" }, 409);
      }

      if (lease.status !== "aceptado") {
        return context.json({ error: "already_deposited" }, 409);
      }

      const escrow = await prepareEscrow(deps, lease);
      const transaction = await deps.chain.escrow.buildFunding({
        contractId: escrow.contractId,
        funder: escrow.tenant,
        amount: lease.depositAmount,
      });
      const pending = await deps.pendingTransactions.replace({ leaseId: lease.id, signerId: user.id, kind: "fund_escrow", transaction });

      return context.json(pendingResponse(pending), 201);
    });
}
