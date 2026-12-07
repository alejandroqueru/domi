import { Hono } from "hono";
import { z } from "zod";
import type { DepositSettlement, SettlementParty } from "../../db/deposit-settlement-store";
import type { AppDeps } from "../../deps";
import { isSignedBy, mergeSignatures } from "../../lib/stellar/signatures";
import { isSignedVersionOf } from "../../lib/stellar/unsigned-transaction";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { readJson } from "../request";
import { closeDeposit, finishSplit } from "./deposit-closing";
import { leaseViewFor } from "./lease-access";
import { settlementResponse } from "./settlement-response";

const signRequest = z.object({ signedXdr: z.string().min(1) });

function hasSigned(settlement: DepositSettlement, party: SettlementParty): boolean {
  return (party === "tenant" ? settlement.tenantSignedAt : settlement.landlordSignedAt) !== null;
}

function otherParty(party: SettlementParty): SettlementParty {
  return party === "tenant" ? "landlord" : "tenant";
}

export function createSettlementRoutes(deps: AppDeps) {
  async function partyView(leaseId: string, userId: string) {
    const view = await leaseViewFor(deps, leaseId, userId);

    if (!view) {
      return null;
    }

    const party: SettlementParty = view.role === "host" ? "landlord" : "tenant";

    return { lease: view.lease, party, settlement: await deps.depositSettlements.findByLease(view.lease.id) };
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .post("/:id/settlement", async (context) => {
      const view = await leaseViewFor(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      const closing = await closeDeposit(deps, view.lease);

      if (!closing.ok) {
        return context.json({ error: closing.reason }, 409);
      }

      const lease = await deps.leases.findById(view.lease.id);
      const settlement = closing.kind === "split" ? settlementResponse(closing.settlement) : null;

      return context.json({ kind: closing.kind, leaseStatus: lease?.status ?? null, settlement });
    })
    .get("/:id/settlement", async (context) => {
      const view = await partyView(context.req.param("id"), context.get("user").id);

      if (!view?.settlement) {
        return context.json({ error: "settlement_not_found" }, 404);
      }

      return context.json(settlementResponse(view.settlement));
    })
    .post("/:id/settlement/sign", async (context) => {
      const parsed = signRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_transaction" }, 400);
      }

      const user = context.get("user");
      const view = await partyView(context.req.param("id"), user.id);
      const settlement = view?.settlement;

      if (!view || !settlement) {
        return context.json({ error: "settlement_not_found" }, 404);
      }

      if (settlement.submittedAt) {
        return context.json({ error: "already_submitted" }, 409);
      }

      if (deps.now() >= settlement.expiresAt) {
        return context.json({ error: "transaction_expired" }, 410);
      }

      const { networkPassphrase } = deps.chain;
      const { signedXdr } = parsed.data;

      if (!isSignedVersionOf(signedXdr, settlement.txHash, networkPassphrase) || !isSignedBy(signedXdr, user.walletAddress, networkPassphrase)) {
        return context.json({ error: "transaction_mismatch" }, 422);
      }

      const signed = await deps.depositSettlements.addSignature(view.lease.id, view.party, deps.now(), (current) =>
        mergeSignatures([current, signedXdr], networkPassphrase),
      );

      if (!signed?.signedXdr) {
        return context.json({ error: "already_submitted" }, 409);
      }

      if (!hasSigned(signed, otherParty(view.party))) {
        return context.json({ settlement: settlementResponse(signed), txHash: null, leaseStatus: view.lease.status });
      }

      const merged = signed.signedXdr;

      if (!(await deps.depositSettlements.claim(view.lease.id, deps.now()))) {
        return context.json({ error: "already_submitted" }, 409);
      }

      let txHash: string;

      try {
        txHash = await deps.chain.submit(merged);
      } catch (error) {
        await deps.depositSettlements.release(view.lease.id);
        console.error(`Submitting the settlement of lease ${view.lease.id} failed`, error);

        return context.json({ error: "submission_failed" }, 502);
      }

      try {
        await finishSplit(deps, view.lease.id, txHash);
      } catch (error) {
        console.error(`Finishing the settlement of lease ${view.lease.id} failed`, error);

        return context.json({ error: "follow_up_failed", txHash }, 502);
      }

      const saved = await deps.depositSettlements.findByLease(view.lease.id);
      const lease = await deps.leases.findById(view.lease.id);

      return context.json({ settlement: saved ? settlementResponse(saved) : null, txHash, leaseStatus: lease?.status ?? null });
    })
    .post("/:id/settlement/mediation", async (context) => {
      const user = context.get("user");
      const view = await partyView(context.req.param("id"), user.id);
      const settlement = view?.settlement;

      if (!view || !settlement) {
        return context.json({ error: "settlement_not_found" }, 404);
      }

      if (settlement.submittedAt) {
        return context.json({ error: "already_submitted" }, 409);
      }

      if (!hasSigned(settlement, view.party)) {
        return context.json({ error: "sign_first" }, 409);
      }

      if (deps.now() < settlement.expiresAt) {
        return context.json({ error: "signing_window_open" }, 409);
      }

      if (!(await deps.depositSettlements.requestMediation(view.lease.id, user.id, deps.now()))) {
        return context.json({ error: "mediation_already_requested" }, 409);
      }

      const saved = await deps.depositSettlements.findByLease(view.lease.id);

      return context.json(saved ? settlementResponse(saved) : null);
    });
}
