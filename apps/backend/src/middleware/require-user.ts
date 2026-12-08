import { getCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import type { AppDeps, User } from "../deps";
import { readSessionToken, SESSION_COOKIE } from "../lib/auth/session";

export type UserVariables = { user: User };

export function requireUser(deps: AppDeps) {
  return createMiddleware<{ Variables: UserVariables }>(async (context, next) => {
    const token = getCookie(context, SESSION_COOKIE);
    const user = token ? await readSessionToken(token, deps.sessionSecret, deps.networkNow()) : null;

    if (!user || !(await deps.users.exists(user))) {
      return context.json({ error: "unauthorized" }, 401);
    }

    context.set("user", user);

    await next();
  });
}
