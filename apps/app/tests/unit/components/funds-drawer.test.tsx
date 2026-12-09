import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { FundsDrawer } from "@/components/funds/funds-drawer";

describe("FundsDrawer", () => {
  beforeEach(() => {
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
      <FundsDrawer open={true} leaseId={null} initialDollars={100} onClose={() => undefined} />,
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
      <FundsDrawer open={true} leaseId={null} initialDollars={100} onClose={() => undefined} />,
    );

    const backdrop = screen.getByRole("button", { name: "Cerrar" });

    expect(backdrop.className).toContain("bg-black/");
    expect(backdrop.className).not.toContain("bg-forest");
  });

  test("hides number input spin buttons", () => {
    render(
      <FundsDrawer open={true} leaseId={null} initialDollars={100} onClose={() => undefined} />,
    );

    const amount = screen.getByRole("spinbutton");

    expect(amount.className).toContain("[appearance:textfield]");
    expect(amount.className).toContain("[&::-webkit-inner-spin-button]:appearance-none");
  });
});
