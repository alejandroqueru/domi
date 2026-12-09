import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { AppDeps } from "../../deps";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { storeFile } from "../../lib/supabase/evidence-storage";
import { MAX_PHOTO_BYTES, RECEIPT_TYPES } from "../uploads";
import { claimForParty, responderOf } from "./claim-access";
import { claimResponse, openedByRoleFor } from "./claim-response";
import { refundDepositToTenant } from "./refund";
import { receiptForm } from "../form-fields";
import { formBody } from "../validated";

const LEASE_CLAIM_TYPES: readonly string[] = ["multa_atraso", "arreglo"];
const REPORT_CLAIM_TYPE = "reporte";

export function createClaimRoutes(deps: AppDeps) {
  async function leaseClaimForTenant(claimId: string, userId: string) {
    const view = await claimForParty(deps, claimId, userId);

    if (!view || !LEASE_CLAIM_TYPES.includes(view.claim.type)) {
      return { error: "claim_not_found", status: 404 as const };
    }

    if (view.role !== "tenant") {
      return { error: "only_tenant", status: 403 as const };
    }

    return view;
  }

  async function answered(claimId: string) {
    const claim = await deps.claims.findById(claimId);
    const lease = claim ? await deps.leases.findById(claim.leaseId) : null;

    if (!claim || !lease) {
      throw new Error(`Claim ${claimId} disappeared after its answer`);
    }

    return {
      claim: await claimResponse(claim, deps.files.signUrls, openedByRoleFor(claim, lease)),
      leaseStatus: lease.status,
    };
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .get("/:id", async (context) => {
      const view = await claimForParty(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      return context.json(
        await claimResponse(view.claim, deps.files.signUrls, openedByRoleFor(view.claim, view.lease)),
      );
    })
    .post("/:id/accept", async (context) => {
      const view = await claimForParty(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      const { claim } = view;

      if (claim.type === REPORT_CLAIM_TYPE) {
        if (view.role !== responderOf(view)) {
          return context.json({ error: "only_other_party_answers" }, 403);
        }

        if (!(await deps.claims.markAccepted(claim.id, deps.now()))) {
          return context.json({ error: "claim_not_open" }, 409);
        }

        return context.json(await answered(claim.id));
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host_answers" }, 403);
      }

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

      if (view.role !== responderOf(view)) {
        return context.json({ error: "only_other_party_answers" }, 403);
      }

      if (!(await deps.claims.markDisputed(view.claim.id, deps.now()))) {
        return context.json({ error: "claim_not_open" }, 409);
      }

      return context.json(await answered(view.claim.id));
    })
    .post("/:id/discount", async (context) => {
      const view = await leaseClaimForTenant(context.req.param("id"), context.get("user").id);

      if ("error" in view) {
        return context.json({ error: view.error }, view.status);
      }

      if (!(await deps.claims.markDiscounted(view.claim.id, deps.now()))) {
        return context.json({ error: "claim_not_open" }, 409);
      }

      return context.json(await answered(view.claim.id));
    })
    .post(
      "/:id/payment",
      bodyLimit({ maxSize: MAX_PHOTO_BYTES, onError: (context) => context.json({ error: "file_too_large" }, 413) }),
      formBody(receiptForm, "invalid_receipt"),
      async (context) => {
        const user = context.get("user");
        const view = await leaseClaimForTenant(context.req.param("id"), user.id);

        if ("error" in view) {
          return context.json({ error: view.error }, view.status);
        }

        const body = await context.req.parseBody();
        const file = body.file;

        if (!(file instanceof File) || file.size === 0) {
          return context.json({ error: "invalid_receipt" }, 400);
        }

        if (!RECEIPT_TYPES.includes(file.type)) {
          return context.json({ error: "receipt_type_not_supported" }, 415);
        }

        if (view.claim.status !== "abierto") {
          return context.json({ error: "claim_not_open" }, 409);
        }

        const stored = await storeFile(
          { kind: "receipt", folderId: view.lease.id, bytes: new Uint8Array(await file.arrayBuffer()), contentType: file.type },
          { upload: deps.files.upload, now: deps.now },
        );
        const receipt = { storagePath: stored.storagePath, sha256: stored.sha256, uploadedBy: user.id };

        if (!(await deps.claims.markPaidWithReceipt(view.claim.id, receipt, deps.now()))) {
          return context.json({ error: "claim_not_open" }, 409);
        }

        return context.json(await answered(view.claim.id));
      },
    )
    .post("/:id/payment/confirm", async (context) => {
      const view = await claimForParty(deps, context.req.param("id"), context.get("user").id);

      if (!view || !LEASE_CLAIM_TYPES.includes(view.claim.type)) {
        return context.json({ error: "claim_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host" }, 403);
      }

      if (!(await deps.claims.confirmPayment(view.claim.id, deps.now()))) {
        return context.json({ error: "no_payment_to_confirm" }, 409);
      }

      return context.json(await answered(view.claim.id));
    });
}
