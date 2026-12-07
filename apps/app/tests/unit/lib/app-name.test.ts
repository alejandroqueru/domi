import { describe, expect, test } from "vitest";
import { APP_NAME } from "@/lib/app-name";

describe("APP_NAME", () => {
  test("defaults to Fidu when the public env var is unset", () => {
    expect(APP_NAME).toBe("Fidu");
  });
});
