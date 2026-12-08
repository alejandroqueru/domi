import { beforeEach, describe, expect, test, vi } from "vitest";

const connect = vi.fn();
const restoreIdentity = vi.fn();
const signXdr = vi.fn();
const readWalletMethod = vi.fn();

vi.mock("@cavos/kit", () => ({
  Cavos: { connect: (...args: unknown[]) => connect(...args) },
  CavosAuth: class {
    restoreIdentity = restoreIdentity;
  },
}));

vi.mock("@/lib/auth/wallet-method", () => ({
  readWalletMethod: () => readWalletMethod(),
}));

vi.mock("@creit.tech/stellar-wallets-kit/sdk", () => ({
  StellarWalletsKit: {
    init: vi.fn(),
    getAddress: vi.fn(),
    signTransaction: vi.fn(),
  },
}));

vi.mock("@creit.tech/stellar-wallets-kit/modules/utils", () => ({
  defaultModules: () => [],
}));

vi.mock("@creit.tech/stellar-wallets-kit/modules/freighter", () => ({
  FREIGHTER_ID: "freighter",
}));

vi.mock("@creit.tech/stellar-wallets-kit/types", () => ({
  Networks: { PUBLIC: "Public Global Stellar Network ; September 2015", TESTNET: "Test SDF Network ; September 2015" },
}));

describe("signLeaseTransaction", () => {
  beforeEach(() => {
    vi.resetModules();
    connect.mockReset();
    restoreIdentity.mockReset();
    signXdr.mockReset();
    readWalletMethod.mockReset();
    process.env.NEXT_PUBLIC_CAVOS_APP_ID = "test-app";
  });

  test("signs with Cavos using the email-scoped app salt", async () => {
    readWalletMethod.mockReturnValue("cavos");
    restoreIdentity.mockReturnValue({ email: "slobo.coding@gmail.com" });
    signXdr.mockResolvedValue("signed-xdr");
    connect.mockResolvedValue({
      wallet: () => ({ chain: "stellar", signXdr }),
    });

    const { signLeaseTransaction } = await import("@/lib/wallets/sign-transaction");
    const signed = await signLeaseTransaction("unsigned-xdr");

    expect(connect).toHaveBeenCalledWith(
      expect.objectContaining({
        appSalt: "domi:slobo.coding@gmail.com",
      }),
    );
    expect(signXdr).toHaveBeenCalledWith("unsigned-xdr");
    expect(signed).toBe("signed-xdr");
  });

  test("rejects when Cavos has no restored email identity", async () => {
    readWalletMethod.mockReturnValue("cavos");
    restoreIdentity.mockReturnValue(null);

    const { signLeaseTransaction } = await import("@/lib/wallets/sign-transaction");

    await expect(signLeaseTransaction("unsigned-xdr")).rejects.toThrow("cavos_session_missing");
  });
});
