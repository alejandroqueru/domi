import { canChangeWallet } from "@domi/domain";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { Profile } from "../../db/profile-store";
import { identityDocument, userRole } from "../../db/schema";
import type { AppDeps } from "../../deps";
import { controlsAccount } from "../../lib/auth/account-control";
import { readChallenge } from "../../lib/auth/challenge";
import { verifyWalletSignature } from "../../lib/auth/wallet-signature";
import { PROFILE_PHOTOS_BUCKET, storeFile } from "../../lib/supabase/evidence-storage";
import { requireUser, type UserVariables } from "../../middleware/require-user";
import { photoForm } from "../form-fields";
import { startSession } from "../session-cookie";
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from "../uploads";
import { formBody, jsonBody } from "../validated";
import { walletProof } from "../wallet-proof";

const name = z.string().trim().min(1).max(100).nullable().optional();

const profileRequest = z.object({
  firstName: name,
  lastNames: name,
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)).nullable().optional(),
  role: z.enum(userRole.enumValues).nullable().optional(),
  documentType: z.enum(identityDocument.enumValues).nullable().optional(),
  documentNumber: z.string().trim().min(1).max(30).nullable().optional(),
});

export function createUserRoutes(deps: AppDeps) {
  async function profileResponse(profile: Profile) {
    const [photoUrl] = profile.photoPath ? await deps.files.signUrls(PROFILE_PHOTOS_BUCKET, [profile.photoPath]) : [];

    return {
      id: profile.id,
      walletAddress: profile.walletAddress,
      firstName: profile.firstName,
      lastNames: profile.lastNames,
      email: profile.email,
      role: profile.role,
      documentType: profile.documentType,
      documentNumber: profile.documentNumber,
      photoUrl: photoUrl ?? null,
    };
  }

  return new Hono<{ Variables: UserVariables }>()
    .use(requireUser(deps))
    .get("/me", async (context) => context.json(await profileResponse(await deps.profiles.find(context.get("user").id))))
    .patch("/me", jsonBody(profileRequest, "invalid_profile"), async (context) => {
      const profile = await deps.profiles.update(context.get("user").id, context.req.valid("json"));

      return context.json(await profileResponse(profile));
    })
    .put(
      "/me/photo",
      bodyLimit({ maxSize: MAX_PHOTO_BYTES, onError: (context) => context.json({ error: "photo_too_large" }, 413) }),
      formBody(photoForm, "photo_missing"),
      async (context) => {
        const user = context.get("user");
        const file = (await context.req.parseBody()).file;

        if (!(file instanceof File) || file.size === 0) {
          return context.json({ error: "photo_missing" }, 400);
        }

        if (!PHOTO_TYPES.includes(file.type)) {
          return context.json({ error: "photo_type_not_supported" }, 415);
        }

        const stored = await storeFile(
          { kind: "profile-photo", folderId: user.id, bytes: new Uint8Array(await file.arrayBuffer()), contentType: file.type },
          { upload: deps.files.upload, now: deps.now },
        );

        return context.json(await profileResponse(await deps.profiles.setPhoto(user.id, stored.storagePath)));
      },
    )
    .delete("/me/photo", async (context) => context.json(await profileResponse(await deps.profiles.setPhoto(context.get("user").id, null))))
    .put("/me/wallet", jsonBody(walletProof, "invalid_request"), async (context) => {
      const user = context.get("user");
      const proof = context.req.valid("json");
      const challenge = readChallenge(proof, deps.sessionSecret, deps.networkNow());

      if (!challenge.ok) {
        return context.json({ error: `challenge_${challenge.reason}` }, 401);
      }

      if (!verifyWalletSignature(proof) || !(await controlsAccount(proof.signer, challenge.address, deps.readAccountSigners))) {
        return context.json({ error: "invalid_signature" }, 401);
      }

      if (challenge.address === user.walletAddress) {
        return context.json({ error: "same_wallet" }, 409);
      }

      if (await deps.profiles.isWalletTaken(challenge.address)) {
        return context.json({ error: "wallet_taken" }, 409);
      }

      if (!canChangeWallet(await deps.profiles.leaseStatuses(user.id))) {
        return context.json({ error: "lease_in_progress" }, 409);
      }

      const profile = await deps.profiles.changeWallet(user.id, challenge.address);
      await startSession(context, { id: profile.id, walletAddress: profile.walletAddress }, deps);

      return context.json(await profileResponse(profile));
    });
}
