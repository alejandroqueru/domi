import { afterEach, describe, expect, test, vi } from "vitest";

describe("landingUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  test("defaults to the local landing app", async () => {
    vi.stubEnv("NEXT_PUBLIC_LANDING_URL", "");

    const { landingUrl } = await import("@/lib/landing-url");

    expect(landingUrl()).toBe("http://localhost:3001");
  });

  test("uses NEXT_PUBLIC_LANDING_URL when set", async () => {
    vi.stubEnv("NEXT_PUBLIC_LANDING_URL", "https://fidu.example");

    const { landingUrl } = await import("@/lib/landing-url");

    expect(landingUrl()).toBe("https://fidu.example");
  });
});
