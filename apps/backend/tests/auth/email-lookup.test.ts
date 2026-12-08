import { describe, expect, test } from "vitest";
import { createApp } from "../../src/app";
import { testDeps } from "../support/deps";

describe("POST /auth/email", () => {
  test("reports a registered email", async () => {
    const app = createApp(
      testDeps({
        profiles: {
          find: async () => {
            throw new Error("not used");
          },
          update: async () => {
            throw new Error("not used");
          },
          setPhoto: async () => {
            throw new Error("not used");
          },
          leaseStatuses: async () => [],
          isWalletTaken: async () => false,
          changeWallet: async () => {
            throw new Error("not used");
          },
          isEmailRegistered: async (email) => email === "slobo.coding@gmail.com",
        },
      }),
    );

    const response = await app.request("/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "  Slobo.Coding@gmail.com " }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ registered: true });
  });

  test("rejects an email that has no account", async () => {
    const app = createApp(
      testDeps({
        profiles: {
          find: async () => {
            throw new Error("not used");
          },
          update: async () => {
            throw new Error("not used");
          },
          setPhoto: async () => {
            throw new Error("not used");
          },
          leaseStatuses: async () => [],
          isWalletTaken: async () => false,
          changeWallet: async () => {
            throw new Error("not used");
          },
          isEmailRegistered: async () => false,
        },
      }),
    );

    const response = await app.request("/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "nuevo@correo.com" }),
    });

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "account_not_found" });
  });
});
