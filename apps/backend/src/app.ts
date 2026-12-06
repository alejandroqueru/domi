import { Hono } from "hono";

export function createApp() {
  return new Hono().get("/health", (context) => context.json({ status: "ok" }));
}
