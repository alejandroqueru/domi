import { addPeriods, CLAIM_RESPONSE_PERIOD, hasPassed, leaseMonths } from "@domi/domain";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { EVIDENCE_BUCKET, storeFile } from "../../lib/supabase/evidence-storage";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { MAX_PHOTO_BYTES, RECEIPT_TYPES } from "../uploads";
import { leaseViewFor } from "./lease-access";
import { pendingResponse } from "./pending-response";
import { activePayment, isLeaseMonth, rentMonthView } from "./rent-month";
import { rentReceiptForm } from "../form-fields";
import { formBody } from "../validated";

const PAYABLE_STATUSES = ["activo", "finalizado", "en_reclamo"];
const paidAt = z.iso.datetime({ offset: true }).transform((value) => new Date(value));

export function createRentRoutes(deps: AppDeps) {
  async function monthView(leaseId: string, month: string, userId: string) {
    const view = await leaseViewFor(deps, leaseId, userId);

    if (!view || !isLeaseMonth(view.lease, month)) {
      return null;
    }

    const stored = await deps.rent.findByMonth(view.lease.id, month);

    return { ...view, month, stored, payment: activePayment(stored) };
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .get("/:id/rent", async (context) => {
      const view = await leaseViewFor(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      const payments = new Map((await deps.rent.listForLease(view.lease.id)).map((payment) => [payment.month, payment]));
      const months = leaseMonths(view.lease.startDate, view.lease.endDate);

      return context.json(months.map((month) => rentMonthView(view.lease, month, payments.get(month) ?? null, deps.now())));
    })
    .get("/:id/rent/:month", async (context) => {
      const view = await monthView(context.req.param("id"), context.req.param("month"), context.get("user").id);

      if (!view) {
        return context.json({ error: "month_not_found" }, 404);
      }

      const receipt = view.stored?.receipt ?? null;
      const [url] = receipt ? await deps.files.signUrls(EVIDENCE_BUCKET, [receipt.storagePath]) : [];

      return context.json({
        ...rentMonthView(view.lease, view.month, view.stored, deps.now()),
        receipt: receipt ? { sha256: receipt.sha256, uploadedAt: receipt.uploadedAt, url: url ?? "" } : null,
      });
    })
    .post("/:id/rent/:month/pay", async (context) => {
      const user = context.get("user");
      const view = await monthView(context.req.param("id"), context.req.param("month"), user.id);

      if (!view) {
        return context.json({ error: "month_not_found" }, 404);
      }

      if (view.role !== "tenant") {
        return context.json({ error: "only_tenant" }, 403);
      }

      if (!PAYABLE_STATUSES.includes(view.lease.status)) {
        return context.json({ error: "lease_not_active" }, 409);
      }

      if (view.payment) {
        return context.json({ error: "already_paid" }, 409);
      }

      const transaction = await deps.chain.lease.buildRentPayment({ leaseId: view.lease.id, tenant: user.walletAddress, month: view.month });
      const pending = await deps.pendingTransactions.replace({ leaseId: view.lease.id, signerId: user.id, kind: "pay_rent", rentMonth: view.month, transaction });

      return context.json(pendingResponse(pending), 201);
    })
    .post(
      "/:id/rent/:month/receipt",
      bodyLimit({ maxSize: MAX_PHOTO_BYTES, onError: (context) => context.json({ error: "file_too_large" }, 413) }),
      formBody(rentReceiptForm, "invalid_receipt"),
      async (context) => {
        const user = context.get("user");
        const view = await monthView(context.req.param("id"), context.req.param("month"), user.id);

        if (!view) {
          return context.json({ error: "month_not_found" }, 404);
        }

        if (view.role !== "tenant") {
          return context.json({ error: "only_tenant" }, 403);
        }

        if (!PAYABLE_STATUSES.includes(view.lease.status)) {
          return context.json({ error: "lease_not_active" }, 409);
        }

        const body = await context.req.parseBody();
        const file = body.file;
        const parsedPaidAt = paidAt.safeParse(body.paidAt);

        if (!(file instanceof File) || file.size === 0 || !parsedPaidAt.success || parsedPaidAt.data > deps.now()) {
          return context.json({ error: "invalid_receipt" }, 400);
        }

        if (!RECEIPT_TYPES.includes(file.type)) {
          return context.json({ error: "receipt_type_not_supported" }, 415);
        }

        if (view.payment) {
          return context.json({ error: "already_paid" }, 409);
        }

        const stored = await storeFile(
          { kind: "receipt", folderId: view.lease.id, bytes: new Uint8Array(await file.arrayBuffer()), contentType: file.type },
          { upload: deps.files.upload, now: deps.now },
        );
        const saved = await deps.rent.submitReceipt({
          leaseId: view.lease.id,
          month: view.month,
          amount: view.lease.rentAmount,
          paidAt: parsedPaidAt.data,
          uploadedBy: user.id,
          uploadedAt: deps.now(),
          storagePath: stored.storagePath,
          sha256: stored.sha256,
        });

        if (!saved) {
          return context.json({ error: "already_paid" }, 409);
        }

        const payment = await deps.rent.findByMonth(view.lease.id, view.month);

        return context.json(rentMonthView(view.lease, view.month, payment, deps.now()), 201);
      },
    )
    .post("/:id/rent/:month/decision-request", async (context) => {
      const view = await monthView(context.req.param("id"), context.req.param("month"), context.get("user").id);

      if (!view) {
        return context.json({ error: "month_not_found" }, 404);
      }

      if (view.role !== "tenant") {
        return context.json({ error: "only_tenant" }, 403);
      }

      const payment = view.payment;

      if (payment?.status !== "pendiente_confirmacion" || !payment.receipt || payment.decisionRequestedAt) {
        return context.json({ error: "nothing_to_decide" }, 409);
      }

      if (!hasPassed(addPeriods(payment.receipt.uploadedAt, CLAIM_RESPONSE_PERIOD, deps.timeScale), deps.now())) {
        return context.json({ error: "landlord_still_has_time" }, 409);
      }

      await deps.rent.requestDecision(view.lease.id, view.month, deps.now());
      const saved = await deps.rent.findByMonth(view.lease.id, view.month);

      return context.json(rentMonthView(view.lease, view.month, saved, deps.now()));
    })
    .post("/:id/rent/:month/confirm", async (context) => {
      const user = context.get("user");
      const view = await monthView(context.req.param("id"), context.req.param("month"), user.id);

      if (!view) {
        return context.json({ error: "month_not_found" }, 404);
      }

      if (view.role !== "host") {
        return context.json({ error: "only_host" }, 403);
      }

      const payment = view.payment;

      if (payment?.status !== "pendiente_confirmacion" || !payment.receipt || !payment.paidAt) {
        return context.json({ error: "nothing_to_confirm" }, 409);
      }

      const transaction = await deps.chain.lease.buildExternalConfirmation({
        leaseId: view.lease.id,
        landlord: user.walletAddress,
        month: view.month,
        paidAt: new Date(Math.min(payment.paidAt.getTime(), deps.networkNow().getTime())),
        receiptHash: payment.receipt.sha256,
      });
      const pending = await deps.pendingTransactions.replace({ leaseId: view.lease.id, signerId: user.id, kind: "confirm_rent", rentMonth: view.month, transaction });

      return context.json(pendingResponse(pending), 201);
    });
}
