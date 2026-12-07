import { isEscalatedToPlatform, settlementSigningDeadline } from "@domi/domain";
import { Hono } from "hono";
import { z } from "zod";
import type { Claim } from "../../db/claim-store";
import type { AppDeps } from "../../deps";
import { hashClaimDecision, hashRentDecision } from "../../lib/claims/claim-hashes";
import { requireMediator } from "../../middleware/require-mediator";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { claimResponse } from "../claims/claim-response";
import { refundDepositToTenant } from "../claims/refund";
import { findClaim } from "../claims/claim-access";
import { buildSplit } from "../leases/deposit-closing";
import { pendingResponse } from "../leases/pending-response";
import { settlementResponse } from "../leases/settlement-response";
import { isUuid, readJson } from "../request";

const rentDecisionRequest = z.object({
  confirmed: z.boolean(),
  summary: z.string().trim().min(20).max(2000),
});

const decisionRequest = z.object({
  decidedFor: z.enum(["tenant", "landlord"]),
  summary: z.string().trim().min(20).max(2000),
});

export function createMediationRoutes(deps: AppDeps) {
  function isAwaitingMediation(claim: Claim): boolean {
    return (
      claim.status === "en_mediacion" ||
      (claim.status === "abierto" && isEscalatedToPlatform(claim.createdAt, claim.respondedAt, deps.now(), deps.timeScale))
    );
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .use(requireMediator(deps))
    .get("/claims", async (context) => {
      const awaiting = await deps.claims.listAwaitingMediation(deps.now(), deps.timeScale);

      return context.json(awaiting.map((claim) => ({ id: claim.id, leaseId: claim.leaseId, type: claim.type, status: claim.status, openedAt: claim.createdAt })));
    })
    .get("/claims/:id", async (context) => {
      const view = await findClaim(deps, context.req.param("id"));

      if (!view) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      const [entry, annexes] = await Promise.all([deps.inventory.listEntry(view.lease.id), deps.inventory.listAnnexes(view.lease.id)]);

      return context.json({
        claim: await claimResponse(view.claim, deps.files.signUrls),
        lease: { id: view.lease.id, status: view.lease.status, depositAmount: view.lease.depositAmount, currency: view.lease.currency },
        inventory: { entry: entry.length, annexes: annexes.length },
      });
    })
    .post("/claims/:id/decision", async (context) => {
      const parsed = decisionRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_decision" }, 400);
      }

      const view = await findClaim(deps, context.req.param("id"));

      if (!view) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      if (!isAwaitingMediation(view.claim)) {
        return context.json({ error: "not_awaiting_mediation" }, 409);
      }

      const reasonHash = hashClaimDecision({ claimId: view.claim.id, ...parsed.data });
      await deps.claims.setDecision(view.claim.id, { decidedFor: parsed.data.decidedFor, summary: parsed.data.summary, reasonHash });

      const transaction = await deps.chain.lease.buildClaimDecision({
        leaseId: view.lease.id,
        claimId: view.claim.id,
        reasonHash,
        mediator: deps.mediationAddress,
      });
      const pending = await deps.pendingTransactions.replace({
        leaseId: view.lease.id,
        signerId: context.get("user").id,
        kind: "decide_claim",
        claimId: view.claim.id,
        transaction,
      });

      return context.json(pendingResponse(pending), 201);
    })
    .post("/claims/:id/refund", async (context) => {
      const view = await findClaim(deps, context.req.param("id"));

      if (!view) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      const isPendingRefund = view.claim.status === "resuelto" && view.claim.decidedFor === "tenant" && view.lease.status !== "cancelado";

      if (!isPendingRefund) {
        return context.json({ error: "no_refund_pending" }, 409);
      }

      await refundDepositToTenant(deps, view.lease.id);

      return context.json({ leaseStatus: "cancelado" });
    })
    .get("/rent-payments", async (context) => {
      const awaiting = await deps.rent.listAwaitingDecision();

      return context.json(
        awaiting.map((payment) => ({ leaseId: payment.leaseId, month: payment.month, amount: payment.amount, paidAt: payment.paidAt, requestedAt: payment.decisionRequestedAt })),
      );
    })
    .post("/rent-payments/:leaseId/:month/decision", async (context) => {
      const parsed = rentDecisionRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_decision" }, 400);
      }

      const leaseId = context.req.param("leaseId");
      const month = context.req.param("month");
      const payment = isUuid(leaseId) ? await deps.rent.findByMonth(leaseId, month) : null;

      if (!payment?.decisionRequestedAt || payment.rejectedAt || payment.status !== "pendiente_confirmacion" || !payment.receipt || !payment.paidAt) {
        return context.json({ error: "not_awaiting_decision" }, 409);
      }

      const draft = { summary: parsed.data.summary, reasonHash: hashRentDecision({ leaseId, month, ...parsed.data }) };

      if (!parsed.data.confirmed) {
        await deps.rent.reject(leaseId, month, draft, deps.now());

        return context.json({ confirmed: false, reasonHash: draft.reasonHash });
      }

      await deps.rent.setDecision(leaseId, month, draft);
      const transaction = await deps.chain.lease.buildPaymentDecision({
        leaseId,
        month,
        paidAt: new Date(Math.min(payment.paidAt.getTime(), deps.networkNow().getTime())),
        receiptHash: payment.receipt.sha256,
        reasonHash: draft.reasonHash,
        mediator: deps.mediationAddress,
      });
      const pending = await deps.pendingTransactions.replace({ leaseId, signerId: context.get("user").id, kind: "decide_rent", rentMonth: month, transaction });

      return context.json(pendingResponse(pending), 201);
    })
    .get("/settlements", async (context) => {
      const awaiting = await deps.depositSettlements.listAwaitingMediation();

      return context.json(
        awaiting.map((settlement) => ({ leaseId: settlement.leaseId, requestedAt: settlement.mediationRequestedAt, ...settlementResponse(settlement) })),
      );
    })
    .post("/settlements/:leaseId/transaction", async (context) => {
      const leaseId = context.req.param("leaseId");
      const settlement = isUuid(leaseId) ? await deps.depositSettlements.findByLease(leaseId) : null;
      const lease = settlement ? await deps.leases.findById(leaseId) : null;

      if (!settlement || !lease) {
        return context.json({ error: "settlement_not_found" }, 404);
      }

      if (!settlement.mediationRequestedBy || settlement.submittedAt) {
        return context.json({ error: "not_awaiting_mediation" }, 409);
      }

      const transaction = await buildSplit(deps, lease, settlement, settlementSigningDeadline(deps.now(), deps.timeScale));
      const pending = await deps.pendingTransactions.replace({ leaseId, signerId: context.get("user").id, kind: "settle_deposit", transaction });

      return context.json(pendingResponse(pending), 201);
    });
}
