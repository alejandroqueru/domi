import { checkDeliveryClaim } from "@domi/domain";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { hashClaimEvidence } from "../../lib/claims/claim-hashes";
import { storeFile } from "../../lib/supabase/evidence-storage";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { claimResponse } from "../claims/claim-response";
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from "../uploads";
import { leaseViewFor } from "./lease-access";
import { pendingResponse } from "./pending-response";
import { reviewDeadline } from "./review-deadline";
import { deliveryClaimForm } from "../form-fields";
import { formBody } from "../validated";

const MAX_FILES = 5;
const description = z.string().trim().min(10).max(1000);

export function createDeliveryClaimRoutes(deps: AppDeps) {
  return new Hono<{ Variables: UserVariables }>().use(requireUser(deps)).post(
    "/:id/claims/delivery",
    bodyLimit({ maxSize: MAX_FILES * MAX_PHOTO_BYTES, onError: (context) => context.json({ error: "files_too_large" }, 413) }),
    formBody(deliveryClaimForm, "invalid_claim"),
    async (context) => {
      const user = context.get("user");
      const view = await leaseViewFor(deps, context.req.param("id"), user.id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      const { lease } = view;
      const deadline = reviewDeadline(lease, deps.timeScale);
      const check = checkDeliveryClaim(view.role, deadline ?? deps.now(), deps.now());

      if (!check.ok) {
        return context.json({ error: check.reason }, check.reason === "only_tenant" ? 403 : 409);
      }

      if (lease.status !== "en_revision_entrada") {
        return context.json({ error: "outside_review_period" }, 409);
      }

      if (await deps.claims.findOpenDelivery(lease.id)) {
        return context.json({ error: "claim_already_open" }, 409);
      }

      const body = await context.req.parseBody({ all: true });
      const parsedDescription = description.safeParse(body.description);
      const files = [body.files].flat().filter((file): file is File => file instanceof File && file.size > 0);

      if (!parsedDescription.success || files.length === 0 || files.length > MAX_FILES) {
        return context.json({ error: "invalid_claim" }, 400);
      }

      if (files.some((file) => !PHOTO_TYPES.includes(file.type))) {
        return context.json({ error: "photo_type_not_supported" }, 415);
      }

      const stored = await Promise.all(
        files.map(async (file) =>
          storeFile(
            { kind: "claim", folderId: lease.id, bytes: new Uint8Array(await file.arrayBuffer()), contentType: file.type },
            { upload: deps.files.upload, now: deps.now },
          ),
        ),
      );

      const claim = await deps.claims.createDelivery({
        leaseId: lease.id,
        openedBy: user.id,
        amount: lease.depositAmount,
        description: parsedDescription.data,
        openedAt: deps.now(),
        evidence: stored.map((file) => ({ storagePath: file.storagePath, sha256: file.sha256 })),
      });

      if (!claim) {
        return context.json({ error: "claim_already_open" }, 409);
      }

      const hash = hashClaimEvidence({ claimId: claim.id, description: parsedDescription.data, sha256s: stored.map((file) => file.sha256) });
      const transaction = await deps.chain.lease.buildEvidence({ leaseId: lease.id, by: user.walletAddress, kind: "Claim", hash });
      const pending = await deps.pendingTransactions.replace({ leaseId: lease.id, signerId: user.id, kind: "anchor_claim", transaction });

      return context.json({
        claim: await claimResponse(claim, deps.files.signUrls, "tenant"),
        signature: pendingResponse(pending),
      }, 201);
    },
  );
}
