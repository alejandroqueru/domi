import { Hono } from "hono";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { isSignedVersionOf } from "../../lib/stellar/unsigned-transaction";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { isUuid, readJson } from "../request";
import { applySubmitted } from "./effects";

const submitRequest = z.object({ signedXdr: z.string().min(1) });

export function createTransactionRoutes(deps: AppDeps) {
  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .post("/:id/submit", async (context) => {
      const parsed = submitRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_transaction" }, 400);
      }

      const id = context.req.param("id");
      const pending = isUuid(id) ? await deps.pendingTransactions.findById(id) : null;

      if (!pending || pending.signerId !== context.get("user").id) {
        return context.json({ error: "transaction_not_found" }, 404);
      }

      if (pending.submittedAt) {
        return context.json({ error: "already_submitted" }, 409);
      }

      if (deps.networkNow() >= pending.expiresAt) {
        return context.json({ error: "transaction_expired" }, 410);
      }

      if (!isSignedVersionOf(parsed.data.signedXdr, pending.txHash, deps.chain.networkPassphrase)) {
        return context.json({ error: "transaction_mismatch" }, 422);
      }

      if (!(await deps.pendingTransactions.claim(pending.id, deps.now()))) {
        return context.json({ error: "already_submitted" }, 409);
      }

      let txHash: string;

      try {
        txHash = await deps.chain.submit(parsed.data.signedXdr);
      } catch (error) {
        await deps.pendingTransactions.release(pending.id);
        console.error(`Submitting transaction ${pending.id} failed`, error);

        return context.json({ error: "submission_failed" }, 502);
      }

      try {
        await applySubmitted(deps, pending, txHash);
      } catch (error) {
        console.error(`Applying transaction ${pending.id} after it was sent failed`, error);

        return context.json({ error: "follow_up_failed", txHash }, 502);
      }

      const lease = await deps.leases.findById(pending.leaseId);

      return context.json({ txHash, leaseStatus: lease?.status ?? null });
    });
}
