import { Hono } from "hono";
import type { AppDeps } from "./deps";
import { createAuthRoutes } from "./routes/auth";
import { createInvitationRoutes } from "./routes/invitations";
import { createLeaseRoutes } from "./routes/leases";
import { createLeaseChainRoutes } from "./routes/leases/chain";
import { createLeaseEntryRoutes } from "./routes/leases/entry";
import { createLeaseInvitationRoutes } from "./routes/leases/invitation";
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
    .route("/transactions", createTransactionRoutes(deps))
    .route("/invitations", createInvitationRoutes(deps));
}

export type AppType = ReturnType<typeof createApp>;
