import { Keypair } from "@stellar/stellar-sdk";
import { eq } from "drizzle-orm";
import type { Hono } from "hono";
import { describe, expect, test } from "vitest";
import { leases } from "../../../src/db/schema";
import { appOn, jsonRequest, sessionCookie, withSession } from "../support/app";
import { inRolledBackTransaction } from "../support/database";
import { insertAcceptedLease, insertUser } from "../support/fixtures";

type ProfileBody = {
  id: string;
  walletAddress: string;
  firstName: string | null;
  lastNames: string | null;
  email: string | null;
  role: string | null;
  documentType: string | null;
  documentNumber: string | null;
  photoUrl: string | null;
};

function photoForm(bytes: string, type = "image/jpeg"): FormData {
  const form = new FormData();
  form.append("file", new File([bytes], "yo.jpg", { type }));

  return form;
}

async function signedWallet(app: Hono, wallet: Keypair, signWith: Keypair = wallet) {
  const challenge = (await (await app.request("/auth/challenge", jsonRequest("POST", { address: wallet.publicKey() }))).json()) as { message: string; token: string };

  return {
    ...challenge,
    scheme: "sep53",
    signer: signWith.publicKey(),
    signature: signWith.signMessage(challenge.message).toString("base64"),
  };
}

function cookieFrom(response: Response): string {
  return (response.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
}

describe("profile", () => {
  test("starts empty and keeps the names and email the user saves", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const user = await insertUser(tx);
      const cookie = await sessionCookie(user);

      const empty = (await (await app.request("/users/me", withSession(cookie))).json()) as ProfileBody;
      const saved = await app.request("/users/me", jsonRequest("PATCH", { firstName: " Ana ", lastNames: "Mora Solís", email: "Ana@Correo.com" }, cookie));
      const partial = await app.request("/users/me", jsonRequest("PATCH", { email: null }, cookie));

      expect(empty).toEqual({ id: user.id, walletAddress: user.walletAddress, firstName: null, lastNames: null, email: null, role: null, documentType: null, documentNumber: null, photoUrl: null });
      expect(saved.status).toBe(200);
      expect(await saved.json()).toMatchObject({ firstName: "Ana", lastNames: "Mora Solís", email: "ana@correo.com" });
      expect(await partial.json()).toMatchObject({ firstName: "Ana", lastNames: "Mora Solís", email: null });
    });
  });

  test("keeps the role the user signed up as", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));

      const asHost = await app.request("/users/me", jsonRequest("PATCH", { role: "host" }, cookie));
      const asTenant = await app.request("/users/me", jsonRequest("PATCH", { role: "tenant" }, cookie));
      const unknown = await app.request("/users/me", jsonRequest("PATCH", { role: "mediator" }, cookie));

      expect(await asHost.json()).toMatchObject({ role: "host" });
      expect(await asTenant.json()).toMatchObject({ role: "tenant" });
      expect(unknown.status).toBe(400);
    });
  });

  test("keeps the identity document", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));

      const saved = await app.request("/users/me", jsonRequest("PATCH", { documentType: "cedula", documentNumber: " 1-1234-0567 " }, cookie));
      const unknownType = await app.request("/users/me", jsonRequest("PATCH", { documentType: "licencia" }, cookie));

      expect(await saved.json()).toMatchObject({ documentType: "cedula", documentNumber: "1-1234-0567" });
      expect(unknownType.status).toBe(400);
    });
  });

  test("rejects a malformed email or an empty name", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));

      const badEmail = await app.request("/users/me", jsonRequest("PATCH", { email: "no-es-un-correo" }, cookie));
      const emptyName = await app.request("/users/me", jsonRequest("PATCH", { firstName: "  " }, cookie));

      expect(badEmail.status).toBe(400);
      expect(await badEmail.json()).toEqual({ error: "invalid_profile" });
      expect(emptyName.status).toBe(400);
    });
  });

  test("requires a session", async () => {
    await inRolledBackTransaction(async (tx) => {
      const response = await appOn(tx).app.request("/users/me");

      expect(response.status).toBe(401);
    });
  });
});

describe("profile photo", () => {
  test("uploads, replaces and removes the photo", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app, uploads } = appOn(tx);
      const user = await insertUser(tx);
      const cookie = await sessionCookie(user);

      const first = (await (await app.request("/users/me/photo", withSession(cookie, { method: "PUT", body: photoForm("foto-1") }))).json()) as ProfileBody;
      const second = (await (await app.request("/users/me/photo", withSession(cookie, { method: "PUT", body: photoForm("foto-2", "image/png") }))).json()) as ProfileBody;
      const removed = (await (await app.request("/users/me/photo", withSession(cookie, { method: "DELETE" }))).json()) as ProfileBody;

      expect(uploads.map((upload) => upload.bucket)).toEqual(["profile-photos", "profile-photos"]);
      expect(uploads[0]?.path).toMatch(new RegExp(`^${user.id}/profile-photo/[0-9a-f]{64}\\.jpg$`));
      expect(first.photoUrl).toBe(`https://files.test/profile-photos/${uploads[0]?.path}`);
      expect(second.photoUrl).toBe(`https://files.test/profile-photos/${uploads[1]?.path}`);
      expect(removed.photoUrl).toBeNull();
    });
  });

  test("only takes images", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));

      const pdf = await app.request("/users/me/photo", withSession(cookie, { method: "PUT", body: photoForm("%PDF", "application/pdf") }));
      const missing = await app.request("/users/me/photo", withSession(cookie, { method: "PUT", body: new FormData() }));

      expect(pdf.status).toBe(415);
      expect(missing.status).toBe(400);
    });
  });
});

describe("changing the wallet", () => {
  test("moves the account to a wallet the user proves is theirs and renews the session", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const user = await insertUser(tx);
      const oldCookie = await sessionCookie(user);
      const wallet = Keypair.random();

      const response = await app.request("/users/me/wallet", jsonRequest("PUT", await signedWallet(app, wallet), oldCookie));
      const withOldSession = await app.request("/users/me", withSession(oldCookie));
      const withNewSession = await app.request("/users/me", withSession(cookieFrom(response)));

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ id: user.id, walletAddress: wallet.publicKey() });
      expect(withOldSession.status).toBe(401);
      expect(await withNewSession.json()).toMatchObject({ id: user.id, walletAddress: wallet.publicKey() });
    });
  });

  test("refuses a signature from someone who does not control the new wallet", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));

      const response = await app.request("/users/me/wallet", jsonRequest("PUT", await signedWallet(app, Keypair.random(), Keypair.random()), cookie));

      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({ error: "invalid_signature" });
    });
  });

  test("refuses a wallet that already belongs to another user", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const cookie = await sessionCookie(await insertUser(tx));
      const otherWallet = Keypair.random();
      await app.request("/auth/verify", jsonRequest("POST", await signedWallet(app, otherWallet)));

      const response = await app.request("/users/me/wallet", jsonRequest("PUT", await signedWallet(app, otherWallet), cookie));

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ error: "wallet_taken" });
    });
  });

  test("waits until every lease of the user is closed", async () => {
    await inRolledBackTransaction(async (tx) => {
      const { app } = appOn(tx);
      const { tenant, lease } = await insertAcceptedLease(tx);
      const cookie = await sessionCookie(tenant);

      const whileAccepted = await app.request("/users/me/wallet", jsonRequest("PUT", await signedWallet(app, Keypair.random()), cookie));
      await tx.update(leases).set({ status: "liberado" }).where(eq(leases.id, lease.id));
      const afterRelease = await app.request("/users/me/wallet", jsonRequest("PUT", await signedWallet(app, Keypair.random()), cookie));

      expect(whileAccepted.status).toBe(409);
      expect(await whileAccepted.json()).toEqual({ error: "lease_in_progress" });
      expect(afterRelease.status).toBe(200);
    });
  });
});
