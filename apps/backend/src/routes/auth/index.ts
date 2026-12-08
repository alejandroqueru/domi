import { Hono } from "hono";
import { deleteCookie } from "hono/cookie";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { controlsAccount } from "../../lib/auth/account-control";
import { createChallenge, readChallenge } from "../../lib/auth/challenge";
import { SESSION_COOKIE } from "../../lib/auth/session";
import { verifyWalletSignature } from "../../lib/auth/wallet-signature";
import { requireUser } from "../../middleware/require-user";
import { startSession } from "../session-cookie";
import { jsonBody } from "../validated";
import { stellarAddress, walletProof } from "../wallet-proof";

const challengeRequest = z.object({ address: stellarAddress });

const emailLookupRequest = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
});

export function createAuthRoutes(deps: AppDeps) {
  return new Hono()
    .post("/challenge", jsonBody(challengeRequest, "invalid_address"), async (context) => {
      const body = context.req.valid("json");

      return context.json(createChallenge(body.address, deps.networkNow(), deps.sessionSecret));
    })
    .post("/email", jsonBody(emailLookupRequest, "invalid_email"), async (context) => {
      const body = context.req.valid("json");
      const registered = await deps.profiles.isEmailRegistered(body.email);

      if (!registered) {
        return context.json({ error: "account_not_found" }, 404);
      }

      return context.json({ registered: true });
    })
    .post("/verify", jsonBody(walletProof, "invalid_request"), async (context) => {
      const body = context.req.valid("json");

      const request = body;
      const challenge = readChallenge(request, deps.sessionSecret, deps.networkNow());

      if (!challenge.ok) {
        return context.json({ error: `challenge_${challenge.reason}` }, 401);
      }

      const isSignatureValid = verifyWalletSignature(request);
      const isSignerInControl = await controlsAccount(request.signer, challenge.address, deps.readAccountSigners);

      if (!isSignatureValid || !isSignerInControl) {
        return context.json({ error: "invalid_signature" }, 401);
      }

      const user = await deps.users.findOrCreateByWallet(challenge.address);
      await startSession(context, user, deps);

      return context.json(user);
    })
    .post("/logout", (context) => {
      deleteCookie(context, SESSION_COOKIE, {
        path: "/",
        secure: true,
        sameSite: "Lax",
      });

      return context.json({ status: "signed_out" });
    })
    .get("/me", requireUser(deps), (context) => context.json(context.get("user")));
}
