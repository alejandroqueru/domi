import { beforeEach, describe, expect, test, vi } from "vitest";

const { hasUsdcTrustline } = vi.hoisted(() => ({
  hasUsdcTrustline: vi.fn(),
}));

vi.mock("@/lib/wallets/balance", () => ({
  hasUsdcTrustline,
}));

import {
  ensureCavosUsdcTrustline,
  ensureCavosWalletDeployed,
} from "@/lib/wallets/ensure-cavos-wallet";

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

describe("ensureCavosUsdcTrustline", () => {
  beforeEach(() => {
    hasUsdcTrustline.mockReset();
  });

  test("opens the USDC trustline through Cavos when missing", async () => {
    hasUsdcTrustline.mockResolvedValue(false);
    const addTrustline = vi.fn().mockResolvedValue("hash");
    const wallet = {
      address: "GWALLET",
      status: "ready" as const,
      create: vi.fn(),
      addTrustline,
    };

    await ensureCavosUsdcTrustline(wallet, "GISSUER");

    expect(hasUsdcTrustline).toHaveBeenCalledWith("GWALLET", "GISSUER");
    expect(addTrustline).toHaveBeenCalledWith({ code: "USDC", issuer: "GISSUER" });
  });

  test("skips addTrustline when the trustline already exists", async () => {
    hasUsdcTrustline.mockResolvedValue(true);
    const addTrustline = vi.fn().mockResolvedValue("hash");
    const wallet = {
      address: "GWALLET",
      status: "ready" as const,
      create: vi.fn(),
      addTrustline,
    };

    await ensureCavosUsdcTrustline(wallet, "GISSUER");

    expect(addTrustline).not.toHaveBeenCalled();
  });

  test("rejects a wallet without addTrustline when the line is missing", async () => {
    hasUsdcTrustline.mockResolvedValue(false);
    const wallet = { address: "GWALLET", status: "ready" as const, create: vi.fn() };

    await expect(ensureCavosUsdcTrustline(wallet, "GISSUER")).rejects.toThrow(
      "cavos_wallet_unavailable",
    );
  });
});
