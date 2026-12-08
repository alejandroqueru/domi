import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { RentPaymentScreen } from "@/components/home/rent-payment-screen";
import { demoActiveLease } from "@/lib/demo/lease";

describe("RentPaymentScreen", () => {
  test("shows the rent due and confirms payment when requested", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const lease = demoActiveLease();

    render(<RentPaymentScreen lease={lease!} onConfirm={onConfirm} />);

    expect(screen.getByRole("heading", { name: "Pagar la renta" })).toBeInTheDocument();
    expect(screen.getByText("Resumen del pago")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Confirmar pago" }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
