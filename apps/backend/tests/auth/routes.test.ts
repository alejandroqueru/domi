import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, test } from "vitest";
import { createApp } from "../../src/app";
import { testDeps } from "../support/deps";

async function signIn(app: ReturnType<typeof createApp>, wallet: Keypair) {
  const challengeResponse = await app.request("/auth/challenge", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ address: wallet.publicKey() }),
  });
  const challenge = (await challengeResponse.json()) as { message: string; token: string };

  return app.request("/auth/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      ...challenge,
      scheme: "sep53",
      signer: wallet.publicKey(),
      signature: wallet.signMessage(challenge.message).toString("base64"),
    }),
  });
}

function sessionCookie(response: Response): string {
  return (response.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
}

describe("auth routes", () => {
  test("signs in with a wallet signature and sets an http-only session cookie", async () => {
    const app = createApp(testDeps());

    const response = await signIn(app, Keypair.random());

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toMatch(/domi_session=.+HttpOnly/i);
  });

  test("returns the signed-in user from the session", async () => {
    const app = createApp(testDeps());
    const wallet = Keypair.random();
    const signedIn = await signIn(app, wallet);

    const response = await app.request("/auth/me", { headers: { cookie: sessionCookie(signedIn) } });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: "user-1", walletAddress: wallet.publicKey() });
  });

  test("keeps the session when the test clock jumps ahead", async () => {
    const deps = testDeps();
    const signedIn = await signIn(createApp(deps), Keypair.random());
    const twoMonthsLater = new Date(deps.now().getTime() + 60 * 24 * 60 * 60 * 1000);

    const response = await createApp({ ...deps, now: () => twoMonthsLater }).request("/auth/me", { headers: { cookie: sessionCookie(signedIn) } });

    expect(response.status).toBe(200);
  });

  test("rejects a session whose user no longer exists", async () => {
    const signedIn = await signIn(createApp(testDeps()), Keypair.random());

    const response = await createApp(testDeps()).request("/auth/me", { headers: { cookie: sessionCookie(signedIn) } });

    expect(response.status).toBe(401);
  });

  test("rejects /auth/me without a session", async () => {
    const response = await createApp(testDeps()).request("/auth/me");

    expect(response.status).toBe(401);
  });

  test("rejects a signature from a key that does not control the account", async () => {
    const app = createApp(testDeps());
    const wallet = Keypair.random();
    const intruder = Keypair.random();
    const challengeResponse = await app.request("/auth/challenge", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ address: wallet.publicKey() }),
    });
    const challenge = (await challengeResponse.json()) as { message: string; token: string };

    const response = await app.request("/auth/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...challenge,
        scheme: "sep53",
        signer: intruder.publicKey(),
        signature: intruder.signMessage(challenge.message).toString("base64"),
      }),
    });

    expect(response.status).toBe(401);
  });

  test("rejects a challenge for an invalid address", async () => {
    const response = await createApp(testDeps()).request("/auth/challenge", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ address: "not-an-address" }),
    });

    expect(response.status).toBe(400);
  });

  test("clears the session on sign out", async () => {
    const response = await createApp(testDeps()).request("/auth/logout", { method: "POST" });

    expect(response.headers.get("set-cookie")).toMatch(/domi_session=;/);
  });
});
