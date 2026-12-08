import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { ReviewSignScreen } from "@/components/checkout/review-sign-screen";
import { findDemoProperty } from "@/lib/demo/properties";

describe("ReviewSignScreen", () => {
  test("keeps the payment button disabled until the tenant accepts the lease", async () => {
    const user = userEvent.setup();
    const property = findDemoProperty("casa-los-laureles");
    const onConfirm = vi.fn();

    render(<ReviewSignScreen property={property!} onConfirm={onConfirm} />);

    const confirmButton = screen.getByRole("button", { name: "Firmar y confirmar el pago" });

    expect(confirmButton).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: /He revisado el contrato/i }));

    expect(confirmButton).toBeEnabled();

    await user.click(confirmButton);

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test("shows the lease summary and amount due at signing", () => {
    const property = findDemoProperty("casa-los-laureles");

    render(<ReviewSignScreen property={property!} onConfirm={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Revise y firme su alquiler" })).toBeInTheDocument();
    expect(screen.getByText("Resumen del contrato")).toBeInTheDocument();
    expect(screen.getByText("Por pagar al firmar")).toBeInTheDocument();
    expect(screen.getByText("Total")).toBeInTheDocument();
  });

  test("opens the full lease text when requested", async () => {
    const user = userEvent.setup();
    const property = findDemoProperty("casa-los-laureles");

    render(<ReviewSignScreen property={property!} onConfirm={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Leer el contrato completo" }));

    expect(screen.getByRole("dialog", { name: "Contrato de alquiler" })).toBeInTheDocument();
  });
});
