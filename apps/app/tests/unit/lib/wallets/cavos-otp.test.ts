import { beforeEach, describe, expect, test, vi } from "vitest";

const sendOtp = vi.fn().mockResolvedValue(undefined);
const clearStoredIdentity = vi.fn();
const restoreIdentity = vi.fn();

vi.mock("@cavos/kit", () => ({
  CavosAuth: class {
    sendOtp = sendOtp;
    clearStoredIdentity = clearStoredIdentity;
    restoreIdentity = restoreIdentity;
  },
  Cavos: { connect: vi.fn() },
}));

describe("sendCavosCode", () => {
  beforeEach(() => {
    vi.resetModules();
    sendOtp.mockClear();
    clearStoredIdentity.mockClear();
    restoreIdentity.mockReset();
    process.env.NEXT_PUBLIC_CAVOS_APP_ID = "test-app";
  });

  test("does not clear identity when sending OTP for the same email", async () => {
    restoreIdentity.mockReturnValue({ email: "slobo.coding@gmail.com", userId: "u1" });

    const { sendCavosCode } = await import("@/lib/wallets/cavos");

    await sendCavosCode("slobo.coding@gmail.com");

    expect(clearStoredIdentity).not.toHaveBeenCalled();
    expect(sendOtp).toHaveBeenCalledWith("slobo.coding@gmail.com");
  });

  test("clears identity only when switching to a different email", async () => {
    restoreIdentity.mockReturnValue({ email: "lobo09.slu@gmail.com", userId: "u1" });

    const { sendCavosCode } = await import("@/lib/wallets/cavos");

    await sendCavosCode("slobo.coding@gmail.com");

    expect(clearStoredIdentity).toHaveBeenCalledOnce();
    expect(sendOtp).toHaveBeenCalledWith("slobo.coding@gmail.com");
  });
});
