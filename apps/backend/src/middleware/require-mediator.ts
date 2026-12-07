import { createMiddleware } from "hono/factory";
import type { AppDeps } from "../deps";
import type { UserVariables } from "./require-user";

export function requireMediator(deps: AppDeps) {
  return createMiddleware<{ Variables: UserVariables }>(async (context, next) => {
    if (context.get("user").walletAddress !== deps.mediationAddress) {
      return context.json({ error: "only_mediator" }, 403);
    }

    await next();
  });
}
