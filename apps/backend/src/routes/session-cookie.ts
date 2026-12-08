import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import type { AppDeps, User } from "../deps";
import { issueSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../lib/auth/session";

export async function startSession(context: Context, user: User, deps: AppDeps) {
  const token = await issueSessionToken(user, deps.sessionSecret, deps.networkNow());

  setCookie(context, SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}
