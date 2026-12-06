import { describe, expect, test } from "vitest";
import { createApp } from "../src/app";

describe("health route", () => {
  test("responds ok", async () => {
    const response = await createApp().request("/health");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });
});
