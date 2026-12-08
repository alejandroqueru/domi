import { beforeEach, describe, expect, test, vi } from "vitest";

const sendOtp = vi.fn().mockResolvedValue(undefined);
const verifyOtp = vi.fn().mockResolvedValue(undefined);
const clearStoredIdentity = vi.fn();
const restoreIdentity = vi.fn();
const connect = vi.fn();

vi.mock("@cavos/kit", () => ({
  CavosAuth: class {
    sendOtp = sendOtp;
    verifyOtp = verifyOtp;
    clearStoredIdentity = clearStoredIdentity;
    restoreIdentity = restoreIdentity;
  },
  Cavos: { connect: (...args: unknown[]) => connect(...args) },
}));

describe("sendCavosCode", () => {
  beforeEach(() => {
    vi.resetModules();
    sendOtp.mockClear();
    verifyOtp.mockClear();
    clearStoredIdentity.mockClear();
    restoreIdentity.mockReset();
    connect.mockReset();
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

describe("connectCavosWithCode", () => {
  beforeEach(() => {
    vi.resetModules();
    sendOtp.mockClear();
    verifyOtp.mockClear();
    connect.mockReset();
    process.env.NEXT_PUBLIC_CAVOS_APP_ID = "test-app";
  });

  test("normalizes the email code before verifying it", async () => {
    connect.mockResolvedValue({
      wallet: () => ({ chain: "stellar", address: "GTEST", status: "ready" }),
    });

    const { connectCavosWithCode } = await import("@/lib/wallets/cavos");

    await connectCavosWithCode("Lobo09.slu@gmail.com", " CrT-zh4 c8g ");

    expect(verifyOtp).toHaveBeenCalledWith("lobo09.slu@gmail.com", "crtzh4c8g");
  });

  test("maps a rejected Cavos code to code_rejected", async () => {
    verifyOtp.mockRejectedValue(
      new Error("That code is wrong or has expired. Request a new one."),
    );

    const { connectCavosWithCode } = await import("@/lib/wallets/cavos");

    await expect(connectCavosWithCode("lobo09.slu@gmail.com", "crtzh4c8g")).rejects.toThrow(
      "code_rejected",
    );
  });
});
