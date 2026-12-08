import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { MoveOutScreen } from "@/components/home/move-out-screen";
import { demoActiveLease, demoMoveOutProposal } from "@/lib/demo/lease";

describe("MoveOutScreen", () => {
  test("shows the deposit proposal and accepts the tenant decision", async () => {
    const user = userEvent.setup();
    const onAccept = vi.fn();
    const lease = demoActiveLease()!;
    const proposal = demoMoveOutProposal(lease.property);

    render(<MoveOutScreen lease={lease} proposal={proposal} onAccept={onAccept} />);

    expect(screen.getByRole("heading", { name: "Revisar la salida" })).toBeInTheDocument();
    expect(screen.getByText("Propuesta de descuento")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Aceptar propuesta" }));

    expect(onAccept).toHaveBeenCalledTimes(1);
  });
});
