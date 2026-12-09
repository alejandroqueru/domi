import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { FundsDrawer } from "@/components/funds/funds-drawer";

const createRampOrder = vi.fn();
const completeMockRampOrder = vi.fn();
const convertXlmToUsdc = vi.fn();
const onFundsCredited = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/lib/funds/ramp-actions", () => ({
  createRampOrder: (...args: unknown[]) => createRampOrder(...args),
  completeMockRampOrder: (...args: unknown[]) => completeMockRampOrder(...args),
}));

vi.mock("@/lib/deposit/deposit-actions", () => ({
  convertXlmToUsdc: (...args: unknown[]) => convertXlmToUsdc(...args),
}));

describe("FundsDrawer", () => {
  beforeEach(() => {
    createRampOrder.mockReset();
    vi.useFakeTimers();
    vi.stubGlobal(
      "requestAnimationFrame",
      (callback: FrameRequestCallback) => window.setTimeout(() => callback(0), 16) as unknown as number,
    );
    vi.stubGlobal("cancelAnimationFrame", (id: number) => {
      window.clearTimeout(id);
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  test("slides in from the right after mounting closed", async () => {
    render(
      <FundsDrawer
        open={true}
        leaseId={null}
        currency="USDC"
        initialDollars={100}
        onClose={() => undefined}
      />,
    );

    const dialog = screen.getByRole("dialog");

    expect(dialog.className).toContain("translate-x-full");

    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(dialog.className).toContain("translate-x-0");
  });

  test("uses a dark backdrop that does not follow forest theme tokens", () => {
    render(
      <FundsDrawer
        open={true}
        leaseId={null}
        currency="USDC"
        initialDollars={100}
        onClose={() => undefined}
      />,
    );

    const backdrop = screen.getByRole("button", { name: "Cerrar" });

    expect(backdrop.className).toContain("bg-black/");
    expect(backdrop.className).not.toContain("bg-forest");
  });

  test("hides number input spin buttons", () => {
    render(
      <FundsDrawer
        open={true}
        leaseId={null}
        currency="USDC"
        initialDollars={100}
        onClose={() => undefined}
      />,
    );

    const amount = screen.getByRole("spinbutton");

    expect(amount.className).toContain("[appearance:textfield]");
    expect(amount.className).toContain("[&::-webkit-inner-spin-button]:appearance-none");
  });

  test("credits mock purchase as USDC and reloads the wallet balance", async () => {
    createRampOrder.mockResolvedValue({
      status: "ok",
      mock: true,
      widgetUrl: "/rampas/simulada?order=order-1",
      order: {
        id: "order-1",
        leaseId: "lease-1",
        status: "pending_payment",
        currencyCode: "USD",
        fiatCents: 10000,
        cryptoAmount: null,
        cryptoTxHash: null,
        createdAt: "2026-12-08T00:00:00.000Z",
      },
    });
    completeMockRampOrder.mockResolvedValue({
      status: "ok",
      order: {
        id: "order-1",
        leaseId: "lease-1",
        status: "completed",
        currencyCode: "USD",
        fiatCents: 10000,
        cryptoAmount: null,
        cryptoTxHash: null,
        createdAt: "2026-12-08T00:00:00.000Z",
      },
    });
    convertXlmToUsdc.mockResolvedValue({ status: "ok" });

    render(
      <FundsDrawer
        open={true}
        leaseId="lease-1"
        currency="USDC"
        initialDollars={100}
        onClose={() => undefined}
        onFundsCredited={onFundsCredited}
      />,
    );

    await act(async () => {
      await vi.runAllTimersAsync();
    });

    await act(async () => {
      screen.getByRole("button", { name: "Continuar con tarjeta" }).click();
    });

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Domi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Completar pago" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await act(async () => {
      screen.getByRole("button", { name: "Completar pago" }).click();
    });

    expect(completeMockRampOrder).toHaveBeenCalledWith(expect.anything(), "order-1");
    expect(convertXlmToUsdc).toHaveBeenCalledWith(expect.anything(), "lease-1", 1_000_000_000);
    expect(screen.getByRole("heading", { name: "Saldo acreditado" })).toBeInTheDocument();
    expect(screen.getByText(/USDC/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Listo" })).toBeInTheDocument();
    expect(onFundsCredited).toHaveBeenCalled();
  });
});
