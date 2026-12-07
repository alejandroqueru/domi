import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, expectTypeOf, test } from "vitest";
import { createApp } from "../../src/app";
import { createDomiClient, type InferRequestType, type InferResponseType } from "../../src/client";
import { testDeps } from "../support/deps";

function clientFor(app: ReturnType<typeof createApp>) {
  return createDomiClient("http://domi.test", { fetch: (input: string | URL | Request, init?: RequestInit) => app.request(input, init) });
}

describe("typed client", () => {
  test("signs in through the typed routes", async () => {
    const app = createApp(testDeps());
    const client = clientFor(app);
    const wallet = Keypair.random();

    const challenge = await (await client.auth.challenge.$post({ json: { address: wallet.publicKey() } })).json();

    if ("error" in challenge) {
      throw new Error(challenge.error);
    }

    const signature = wallet.signMessage(challenge.message).toString("base64");
    const verified = await client.auth.verify.$post({ json: { ...challenge, scheme: "sep53", signer: wallet.publicKey(), signature } });

    expect(verified.status).toBe(200);
    expect(await verified.json()).toMatchObject({ walletAddress: wallet.publicKey() });
  });

  test("answers a malformed JSON body with a JSON error", async () => {
    const response = await createApp(testDeps()).request("/auth/challenge", { method: "POST", headers: { "content-type": "application/json" }, body: "{" });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "malformed_body" });
  });

  test("types request bodies, forms and responses", () => {
    const client = clientFor(createApp(testDeps()));

    expectTypeOf<InferRequestType<typeof client.leases.$post>["json"]>().toMatchTypeOf<{ propertyId: string; currency: "USDC" | "XLM"; rentAmount: number }>();
    expectTypeOf<InferRequestType<(typeof client.leases)[":id"]["rent"][":month"]["receipt"]["$post"]>["form"]>().toMatchTypeOf<{ file: File; paidAt: string }>();
    expectTypeOf<InferRequestType<(typeof client.transactions)[":id"]["submit"]["$post"]>["json"]>().toEqualTypeOf<{ signedXdr: string }>();
    expectTypeOf<InferResponseType<(typeof client.leases)[":id"]["$get"], 200>>().toHaveProperty("status");
  });
});
