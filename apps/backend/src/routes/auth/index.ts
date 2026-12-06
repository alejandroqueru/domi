import { StrKey } from "@stellar/stellar-sdk";
import { Hono } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import type { AppDeps } from "../../deps";
import { controlsAccount } from "../../lib/auth/account-control";
import { createChallenge, readChallenge } from "../../lib/auth/challenge";
import { issueSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../../lib/auth/session";
import { verifyWalletSignature } from "../../lib/auth/wallet-signature";
import { requireUser } from "../../middleware/require-user";

const stellarAddress = z.string().refine((value) => StrKey.isValidEd25519PublicKey(value), "Invalid Stellar address");

const challengeRequest = z.object({ address: stellarAddress });

const verifyRequest = z.object({
  message: z.string(),
  token: z.string(),
  scheme: z.enum(["sep53", "cavos"]),
  signer: stellarAddress,
  signature: z.string(),
});

export function createAuthRoutes(deps: AppDeps) {
  return new Hono()
    .post("/challenge", async (context) => {
      const parsed = challengeRequest.safeParse(await context.req.json());

      if (!parsed.success) {
        return context.json({ error: "invalid_address" }, 400);
      }

      return context.json(createChallenge(parsed.data.address, deps.now(), deps.sessionSecret));
    })
    .post("/verify", async (context) => {
      const parsed = verifyRequest.safeParse(await context.req.json());

      if (!parsed.success) {
        return context.json({ error: "invalid_request" }, 400);
      }

      const request = parsed.data;
      const challenge = readChallenge(request, deps.sessionSecret, deps.now());

      if (!challenge.ok) {
        return context.json({ error: `challenge_${challenge.reason}` }, 401);
      }

      const isSignatureValid = verifyWalletSignature(request);
      const isSignerInControl = await controlsAccount(request.signer, challenge.address, deps.readAccountSigners);

      if (!isSignatureValid || !isSignerInControl) {
        return context.json({ error: "invalid_signature" }, 401);
      }

      const user = await deps.users.findOrCreateByWallet(challenge.address);
      const token = await issueSessionToken(user, deps.sessionSecret, deps.now());

      setCookie(context, SESSION_COOKIE, token, {
        httpOnly: true,
        secure: true,
        sameSite: "Lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
      });

      return context.json(user);
    })
    .post("/logout", (context) => {
      deleteCookie(context, SESSION_COOKIE, { path: "/" });

      return context.json({ status: "signed_out" });
    })
    .get("/me", requireUser(deps), (context) => context.json(context.get("user")));
}
