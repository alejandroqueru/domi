import { Hono } from "hono";
import type { AppDeps } from "./deps";
import { createAuthRoutes } from "./routes/auth";

export function createApp(deps: AppDeps) {
  return new Hono()
    .get("/health", (context) => context.json({ status: "ok" }))
    .route("/auth", createAuthRoutes(deps));
}
