import { describe, expect, test } from "vitest";
import { createApp } from "../src/app";
import { testDeps } from "./support/deps";

describe("health route", () => {
  test("responds ok", async () => {
    const response = await createApp(testDeps()).request("/health");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });
});
