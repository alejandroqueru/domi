import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import type { AppDeps } from "./deps";
import { createAuthRoutes } from "./routes/auth";
import { createInvitationRoutes } from "./routes/invitations";
import { createLeaseRoutes } from "./routes/leases";
import { createClaimRoutes } from "./routes/claims";
import { createLeaseChainRoutes } from "./routes/leases/chain";
import { createDeliveryClaimRoutes } from "./routes/leases/delivery-claim";
import { createLeaseEntryRoutes } from "./routes/leases/entry";
import { createLeaseInvitationRoutes } from "./routes/leases/invitation";
import { createConversionRoutes } from "./routes/leases/conversion";
import { createLeaseClaimRoutes } from "./routes/leases/lease-claims";
import { createRentRoutes } from "./routes/leases/rent";
import { createSettlementRoutes } from "./routes/leases/settlement";
import { createMediationRoutes } from "./routes/mediation";
import { createPropertyRoutes } from "./routes/properties";
import { createRampRoutes } from "./routes/ramps";
import { createTestModeRoutes } from "./routes/test-mode";
import { createTransactionRoutes } from "./routes/transactions";
import { createUserRoutes } from "./routes/users";
import { createWorkerRoutes } from "./routes/worker";

export function createApp(deps: AppDeps) {
  const clock = deps.testClock;

  return new Hono()
    .onError((error, context) => {
      if (error instanceof HTTPException && error.status === 400) {
        return context.json({ error: "malformed_body" }, 400);
      }

      console.error(error);

      return context.json({ error: "internal_error" }, 500);
    })
    .use(async (_context, next) => {
      if (clock) {
        await clock.refresh();
      }

      await next();
    })
    .get("/health", (context) => context.json({ status: "ok" }))
    .route("/auth", createAuthRoutes(deps))
    .route("/users", createUserRoutes(deps))
    .route("/properties", createPropertyRoutes(deps))
    .route("/leases", createLeaseRoutes(deps))
    .route("/leases", createLeaseInvitationRoutes(deps))
    .route("/leases", createLeaseChainRoutes(deps))
    .route("/leases", createLeaseEntryRoutes(deps))
    .route("/leases", createDeliveryClaimRoutes(deps))
    .route("/leases", createSettlementRoutes(deps))
    .route("/leases", createRentRoutes(deps))
    .route("/leases", createLeaseClaimRoutes(deps))
    .route("/leases", createConversionRoutes(deps))
    .route("/ramps", createRampRoutes(deps))
    .route("/claims", createClaimRoutes(deps))
    .route("/mediation", createMediationRoutes(deps))
    .route("/transactions", createTransactionRoutes(deps))
    .route("/worker", createWorkerRoutes(deps))
    .route("/test-mode", createTestModeRoutes(deps))
    .route("/invitations", createInvitationRoutes(deps));
}

export type AppType = ReturnType<typeof createApp>;
