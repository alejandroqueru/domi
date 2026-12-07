import { Hono } from "hono";
import type { AppDeps } from "./deps";
import { createAuthRoutes } from "./routes/auth";
import { createInvitationRoutes } from "./routes/invitations";
import { createLeaseRoutes } from "./routes/leases";
import { createClaimRoutes } from "./routes/claims";
import { createLeaseChainRoutes } from "./routes/leases/chain";
import { createDeliveryClaimRoutes } from "./routes/leases/delivery-claim";
import { createLeaseEntryRoutes } from "./routes/leases/entry";
import { createLeaseInvitationRoutes } from "./routes/leases/invitation";
import { createLeaseClaimRoutes } from "./routes/leases/lease-claims";
import { createRentRoutes } from "./routes/leases/rent";
import { createSettlementRoutes } from "./routes/leases/settlement";
import { createMediationRoutes } from "./routes/mediation";
import { createPropertyRoutes } from "./routes/properties";
import { createTransactionRoutes } from "./routes/transactions";

export function createApp(deps: AppDeps) {
  return new Hono()
    .get("/health", (context) => context.json({ status: "ok" }))
    .route("/auth", createAuthRoutes(deps))
    .route("/properties", createPropertyRoutes(deps))
    .route("/leases", createLeaseRoutes(deps))
    .route("/leases", createLeaseInvitationRoutes(deps))
    .route("/leases", createLeaseChainRoutes(deps))
    .route("/leases", createLeaseEntryRoutes(deps))
    .route("/leases", createDeliveryClaimRoutes(deps))
    .route("/leases", createSettlementRoutes(deps))
    .route("/leases", createRentRoutes(deps))
    .route("/leases", createLeaseClaimRoutes(deps))
    .route("/claims", createClaimRoutes(deps))
    .route("/mediation", createMediationRoutes(deps))
    .route("/transactions", createTransactionRoutes(deps))
    .route("/invitations", createInvitationRoutes(deps));
}

export type AppType = ReturnType<typeof createApp>;
