import { describe, expect, test, vi } from "vitest";
import { ensureCavosWalletDeployed } from "@/lib/wallets/ensure-cavos-wallet";

describe("ensureCavosWalletDeployed", () => {
  test("creates the account when Cavos reports undeployed", async () => {
    const create = vi.fn().mockResolvedValue(undefined);
    const wallet = { status: "undeployed" as const, create };

    await ensureCavosWalletDeployed(wallet);

    expect(create).toHaveBeenCalledOnce();
  });

  test("skips create when the account is already ready", async () => {
    const create = vi.fn().mockResolvedValue(undefined);
    const wallet = { status: "ready" as const, create };

    await ensureCavosWalletDeployed(wallet);

    expect(create).not.toHaveBeenCalled();
  });

  test("rejects a wallet that still needs device approval", async () => {
    const create = vi.fn().mockResolvedValue(undefined);
    const wallet = { status: "needs-device-approval" as const, create };

    await expect(ensureCavosWalletDeployed(wallet)).rejects.toThrow(
      "cavos_device_approval_required",
    );
    expect(create).not.toHaveBeenCalled();
  });
});
