import {
  canTransition,
  checkLeaseTerms,
  DEFAULT_CLAIM_PERIOD_DAYS,
  DEFAULT_REVIEW_PERIOD_DAYS,
  defaultDeposit,
  LEASE_CURRENCIES,
} from "@domi/domain";
import { Hono } from "hono";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { hashLeaseRules, RULES_TEMPLATE_VERSION } from "../../lib/leases/rules-hash";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { isUuid, readJson } from "../request";
import { leaseViewFor } from "./lease-access";
import { leaseResponse } from "./lease-response";

const lateFeeRequest = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("fixed"), amount: z.number().int() }),
  z.object({ kind: z.literal("percent"), basisPoints: z.number().int() }),
]);

const createLeaseRequest = z.object({
  propertyId: z.string(),
  currency: z.enum(LEASE_CURRENCIES),
  rentAmount: z.number().int(),
  depositAmount: z.number().int().optional(),
  paymentDay: z.number().int(),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  reviewPeriodDays: z.number().int().default(DEFAULT_REVIEW_PERIOD_DAYS),
  claimPeriodDays: z.number().int().default(DEFAULT_CLAIM_PERIOD_DAYS),
  lateFee: lateFeeRequest.nullable().default(null),
  lateFeeGraceDays: z.number().int().default(0),
});

export function createLeaseRoutes(deps: AppDeps) {
  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .post("/", async (context) => {
      const parsed = createLeaseRequest.safeParse(await readJson(context.req));

      if (!parsed.success) {
        return context.json({ error: "invalid_lease" }, 400);
      }

      const { propertyId, depositAmount, ...request } = parsed.data;
      const hostId = context.get("user").id;
      const property = isUuid(propertyId) ? await deps.properties.findById(propertyId) : null;

      if (!property || property.hostId !== hostId) {
        return context.json({ error: "property_not_found" }, 404);
      }

      const terms = { ...request, depositAmount: depositAmount ?? defaultDeposit(request.rentAmount) };
      const termsCheck = checkLeaseTerms(terms);

      if (!termsCheck.ok) {
        return context.json({ error: termsCheck.reason }, 422);
      }

      const lease = await deps.leases.create({ ...terms, propertyId, hostId });

      if (!lease) {
        return context.json({ error: "property_has_open_lease" }, 409);
      }

      const view = { lease, property, role: "host" as const, openInvitationExpiresAt: null };

      return context.json(await leaseResponse(view, deps.files.signUrls), 201);
    })
    .get("/", async (context) => context.json(await deps.leases.listForUser(context.get("user").id)))
    .get("/:id", async (context) => {
      const view = await leaseViewFor(deps, context.req.param("id"), context.get("user").id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      return context.json(await leaseResponse(view, deps.files.signUrls));
    })
    .post("/:id/accept-rules", async (context) => {
      const user = context.get("user");
      const view = await leaseViewFor(deps, context.req.param("id"), user.id);

      if (!view) {
        return context.json({ error: "lease_not_found" }, 404);
      }

      if (view.role !== "tenant") {
        return context.json({ error: "only_tenant_accepts_rules" }, 403);
      }

      const { lease, property } = view;

      if (!canTransition(lease.status, "aceptado")) {
        return context.json({ error: "rules_already_accepted" }, 409);
      }

      const rulesHash = hashLeaseRules({
        templateVersion: RULES_TEMPLATE_VERSION,
        leaseId: lease.id,
        hostWallet: lease.hostWallet,
        tenantWallet: user.walletAddress,
        property: {
          name: property.name,
          province: property.province,
          canton: property.canton,
          district: property.district,
          addressLine: property.addressLine,
        },
        currency: lease.currency,
        rentAmount: lease.rentAmount,
        depositAmount: lease.depositAmount,
        paymentDay: lease.paymentDay,
        startDate: lease.startDate,
        endDate: lease.endDate,
        reviewPeriodDays: lease.reviewPeriodDays,
        claimPeriodDays: lease.claimPeriodDays,
        lateFee: lease.lateFee,
        lateFeeGraceDays: lease.lateFeeGraceDays,
      });

      if (!(await deps.leases.acceptRules(lease.id, user.id, rulesHash, deps.now()))) {
        return context.json({ error: "rules_already_accepted" }, 409);
      }

      const accepted = await leaseViewFor(deps, lease.id, user.id);

      if (!accepted) {
        throw new Error(`Lease ${lease.id} disappeared after accepting the rules`);
      }

      return context.json(await leaseResponse(accepted, deps.files.signUrls));
    });
}
