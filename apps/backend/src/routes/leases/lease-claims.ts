import {
  checkDamageCharge,
  checkFineClaim,
  checkLeaseClaimWindow,
  checkMaintenanceReport,
  claimDeadline,
  leaseEnd,
} from "@domi/domain";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { Claim } from "../../db/claim-store";
import type { AppDeps, User } from "../../deps";
import { hashClaimEvidence } from "../../lib/claims/claim-hashes";
import { storeFile } from "../../lib/supabase/evidence-storage";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import {
  claimResponse,
  claimSummaryResponse,
  openedByRoleFor,
} from "../claims/claim-response";
import { MAX_PHOTO_BYTES, PHOTO_TYPES, RECEIPT_TYPES } from "../uploads";
import { type LeaseView, leaseViewFor } from "./lease-access";
import { pendingResponse } from "./pending-response";
import { isLeaseMonth, rentMonthView } from "./rent-month";
import { jsonBody } from "../validated";
import { repairClaimForm, reportClaimForm } from "../form-fields";
import { formBody } from "../validated";

const MAX_PHOTOS = 5;
const lateFeeRequest = z.object({ month: z.string() });
const repairFields = z.object({
  description: z.string().trim().min(10).max(1000),
  amount: z.coerce.number().int().positive(),
  itemId: z.uuid(),
});
const reportFields = z.object({
  description: z.string().trim().min(10).max(1000),
});

export function createLeaseClaimRoutes(deps: AppDeps) {
  function windowCheck(view: LeaseView) {
    const { lease } = view;

    return checkLeaseClaimWindow(
      lease.status,
      leaseEnd(lease.endDate),
      claimDeadline(lease.endDate, lease.claimPeriodDays, deps.timeScale),
      deps.now(),
    );
  }

  async function anchored(claim: Claim, user: User) {
    const hash = hashClaimEvidence({
      claimId: claim.id,
      description: claim.description ?? "",
      sha256s: claim.evidence.map((file) => file.sha256),
    });
    const transaction = await deps.chain.lease.buildEvidence({ leaseId: claim.leaseId, by: user.walletAddress, kind: "Claim", hash });
    const pending = await deps.pendingTransactions.replace({ leaseId: claim.leaseId, signerId: user.id, kind: "anchor_claim", claimId: claim.id, transaction });

    const lease = await deps.leases.findById(claim.leaseId);

    if (!lease) {
      throw new Error(`Lease ${claim.leaseId} disappeared after opening a claim`);
    }

    return {
      claim: await claimResponse(claim, deps.files.signUrls, openedByRoleFor(claim, lease)),
      signature: pendingResponse(pending),
    };
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .get("/:id/claims", async (context) => {
      const view = await leaseViewFor(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      const listed = await deps.claims.listForLease(view.lease.id);

      return context.json(
        listed.map((claim) => claimSummaryResponse(claim, openedByRoleFor(claim, view.lease))),
      );
    })
    .post("/:id/claims/late-fee", jsonBody(lateFeeRequest, "invalid_claim"), async (context) => {
      const body = context.req.valid("json");

      const user = context.get("user");
      const view = await leaseViewFor(deps, context.req.param("id"), user.id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host" }, 403);
      }

      const window = windowCheck(view);

      if (!window.ok) {
        return context.json({ error: window.reason }, 409);
      }

      const { lease } = view;
      const { month } = body;

      if (!isLeaseMonth(lease, month)) {
        return context.json({ error: "month_not_found" }, 404);
      }

      const rent = rentMonthView(lease, month, await deps.rent.findByMonth(lease.id, month), deps.now());
      const fine = checkFineClaim(lease.lateFee, lease.rentAmount, rent.lateFee);

      if (!fine.ok) {
        return context.json({ error: rent.lateFee === 0 && lease.lateFee ? "rent_not_late" : fine.reason }, 409);
      }

      const created = await deps.claims.createLeaseClaim({
        leaseId: lease.id,
        type: "multa_atraso",
        openedBy: user.id,
        amount: rent.lateFee,
        description: `Multa por atraso de la renta de ${month}`,
        rentMonth: month,
        citedInventoryItemId: null,
        openedAt: deps.now(),
        deposit: lease.depositAmount,
        evidence: [],
      });

      if (!created.ok) {
        return context.json({ error: created.reason }, 409);
      }

      return context.json(await anchored(created.claim, user), 201);
    })
    .post(
      "/:id/claims/repair",
      bodyLimit({ maxSize: (MAX_PHOTOS + 1) * MAX_PHOTO_BYTES, onError: (context) => context.json({ error: "files_too_large" }, 413) }),
      formBody(repairClaimForm, "invalid_claim"),
      async (context) => {
        const user = context.get("user");
        const view = await leaseViewFor(deps, context.req.param("id"), user.id);

        if (!view) {
          return context.json({ error: "lease_not_found" }, 404);
        }

        if (view.role !== "host") {
          return context.json({ error: "only_host" }, 403);
        }

        const window = windowCheck(view);

        if (!window.ok) {
          return context.json({ error: window.reason }, 409);
        }

        const body = await context.req.parseBody({ all: true });
        const fields = repairFields.safeParse(body);
        const photos = [body.files].flat().filter((file): file is File => file instanceof File && file.size > 0);
        const invoice = body.invoice instanceof File && body.invoice.size > 0 ? body.invoice : null;

        if (!fields.success || photos.length === 0 || photos.length > MAX_PHOTOS) {
          return context.json({ error: "invalid_claim" }, 400);
        }

        if (photos.some((file) => !PHOTO_TYPES.includes(file.type)) || (invoice && !RECEIPT_TYPES.includes(invoice.type))) {
          return context.json({ error: "file_type_not_supported" }, 415);
        }

        const { lease } = view;
        const [entry, annexes] = await Promise.all([deps.inventory.listEntry(lease.id), deps.inventory.listAnnexes(lease.id)]);
        const cited = [...entry, ...annexes].find((item) => item.id === fields.data.itemId) ?? null;
        const charge = checkDamageCharge({
          amount: fields.data.amount,
          citedEntryItem: cited ? { space: cited.space, isAnnex: cited.isAnnex } : null,
          hasInvoiceOrQuote: invoice !== null,
        });

        if (!charge.ok) {
          return context.json({ error: charge.reason }, 422);
        }

        const store = (file: File) =>
          file.arrayBuffer().then((bytes) =>
            storeFile({ kind: "claim", folderId: lease.id, bytes: new Uint8Array(bytes), contentType: file.type }, { upload: deps.files.upload, now: deps.now }),
          );
        const storedPhotos = await Promise.all(photos.map(store));
        const storedInvoice = invoice ? await store(invoice) : null;

        const created = await deps.claims.createLeaseClaim({
          leaseId: lease.id,
          type: "arreglo",
          openedBy: user.id,
          amount: fields.data.amount,
          description: fields.data.description,
          rentMonth: null,
          citedInventoryItemId: fields.data.itemId,
          openedAt: deps.now(),
          deposit: lease.depositAmount,
          evidence: [
            ...storedPhotos.map((file) => ({ storagePath: file.storagePath, sha256: file.sha256, isInvoice: false })),
            ...(storedInvoice ? [{ storagePath: storedInvoice.storagePath, sha256: storedInvoice.sha256, isInvoice: true }] : []),
          ],
        });

        if (!created.ok) {
          return context.json({ error: created.reason }, 409);
        }

        return context.json(await anchored(created.claim, user), 201);
      },
    )
    .post(
      "/:id/claims/report",
      bodyLimit({
        maxSize: MAX_PHOTOS * MAX_PHOTO_BYTES,
        onError: (context) => context.json({ error: "files_too_large" }, 413),
      }),
      formBody(reportClaimForm, "invalid_claim"),
      async (context) => {
        const user = context.get("user");
        const view = await leaseViewFor(deps, context.req.param("id"), user.id);

        if (!view) {
          return context.json({ error: "lease_not_found" }, 404);
        }

        const allowed = checkMaintenanceReport(view.lease.status);

        if (!allowed.ok) {
          return context.json({ error: allowed.reason }, 409);
        }

        const body = await context.req.parseBody({ all: true });
        const fields = reportFields.safeParse(body);
        const photos = [body.files].flat().filter((file): file is File => file instanceof File && file.size > 0);

        if (!fields.success || photos.length === 0 || photos.length > MAX_PHOTOS) {
          return context.json({ error: "invalid_claim" }, 400);
        }

        if (photos.some((file) => !PHOTO_TYPES.includes(file.type))) {
          return context.json({ error: "file_type_not_supported" }, 415);
        }

        const { lease } = view;
        const storedPhotos = await Promise.all(
          photos.map((file) =>
            file.arrayBuffer().then((bytes) =>
              storeFile(
                {
                  kind: "claim",
                  folderId: lease.id,
                  bytes: new Uint8Array(bytes),
                  contentType: file.type,
                },
                { upload: deps.files.upload, now: deps.now },
              ),
            ),
          ),
        );

        const created = await deps.claims.createLeaseClaim({
          leaseId: lease.id,
          type: "reporte",
          openedBy: user.id,
          amount: 0,
          description: fields.data.description,
          rentMonth: null,
          citedInventoryItemId: null,
          openedAt: deps.now(),
          deposit: lease.depositAmount,
          evidence: storedPhotos.map((file) => ({
            storagePath: file.storagePath,
            sha256: file.sha256,
            isInvoice: false,
          })),
        });

        if (!created.ok) {
          return context.json({ error: created.reason }, 409);
        }

        return context.json(await anchored(created.claim, user), 201);
      },
    );
}
