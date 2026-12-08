import { describe, expect, test } from "vitest";
import { entryPhase } from "@/lib/entry/entry-phase";

describe("entryPhase", () => {
  test("sends hosts to register while the lease is deposited", () => {
    expect(entryPhase({ role: "host", status: "depositado", hasOpenClaim: false, claiming: false })).toBe(
      "host_register",
    );
  });

  test("keeps hosts waiting after keys are delivered", () => {
    expect(
      entryPhase({ role: "host", status: "en_revision_entrada", hasOpenClaim: false, claiming: false }),
    ).toBe("host_waiting");
  });

  test("keeps tenants waiting until the host delivers keys", () => {
    expect(
      entryPhase({ role: "tenant", status: "depositado", hasOpenClaim: false, claiming: false }),
    ).toBe("tenant_waiting_keys");
  });

  test("lets tenants review after keys are delivered", () => {
    expect(
      entryPhase({ role: "tenant", status: "en_revision_entrada", hasOpenClaim: false, claiming: false }),
    ).toBe("tenant_review");
  });

  test("opens the claim form when the tenant is writing one", () => {
    expect(
      entryPhase({ role: "tenant", status: "en_revision_entrada", hasOpenClaim: false, claiming: true }),
    ).toBe("tenant_claiming");
  });

  test("shows the sent claim when one is open", () => {
    expect(
      entryPhase({ role: "tenant", status: "en_revision_entrada", hasOpenClaim: true, claiming: false }),
    ).toBe("tenant_claim_sent");
  });

  test("marks the entry as confirmed once the lease is active", () => {
    expect(entryPhase({ role: "tenant", status: "activo", hasOpenClaim: false, claiming: false })).toBe(
      "tenant_confirmed",
    );
  });
});
