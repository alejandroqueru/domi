import { Hono } from "hono";
import type { AppDeps } from "./deps";
import { createAuthRoutes } from "./routes/auth";
import { createInvitationRoutes } from "./routes/invitations";
import { createLeaseRoutes } from "./routes/leases";
import { createLeaseInvitationRoutes } from "./routes/leases/invitation";
import { createPropertyRoutes } from "./routes/properties";

export function createApp(deps: AppDeps) {
  return new Hono()
    .get("/health", (context) => context.json({ status: "ok" }))
    .route("/auth", createAuthRoutes(deps))
    .route("/properties", createPropertyRoutes(deps))
    .route("/leases", createLeaseRoutes(deps))
    .route("/leases", createLeaseInvitationRoutes(deps))
    .route("/invitations", createInvitationRoutes(deps));
}

export type AppType = ReturnType<typeof createApp>;
