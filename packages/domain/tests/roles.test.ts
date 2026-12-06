import { describe, expect, test } from "vitest";
import { roleInLease } from "../src/roles";

const lease = { hostId: "host-1", tenantId: "tenant-1" };

describe("roleInLease", () => {
  test("returns host for the lease host", () => {
    expect(roleInLease("host-1", lease)).toBe("host");
  });

  test("returns tenant for the lease tenant", () => {
    expect(roleInLease("tenant-1", lease)).toBe("tenant");
  });

  test("returns null for someone outside the lease", () => {
    expect(roleInLease("stranger", lease)).toBeNull();
  });

  test("returns null for anyone but the host while no tenant has joined", () => {
    expect(roleInLease("tenant-1", { hostId: "host-1", tenantId: null })).toBeNull();
  });

  test("lets the same person be host of one lease and tenant of another", () => {
    const otherLease = { hostId: "someone-else", tenantId: "host-1" };

    expect(roleInLease("host-1", lease)).toBe("host");
    expect(roleInLease("host-1", otherLease)).toBe("tenant");
  });
});
