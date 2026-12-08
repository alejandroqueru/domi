import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { AddPropertyScreen } from "@/components/host/add-property-screen";

describe("AddPropertyScreen", () => {
  test("continues to review when the required fields are filled", async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();

    render(<AddPropertyScreen onContinue={onContinue} />);

    expect(screen.getByRole("button", { name: "Continuar a revisión" })).toBeDisabled();

    await user.type(screen.getByLabelText("Nombre de la vivienda"), "Casa Demo Escazú");
    await user.type(screen.getByLabelText("Distrito"), "San Rafael");
    await user.type(screen.getByLabelText("Cantón"), "Escazú");
    await user.type(screen.getByLabelText("Renta mensual"), "1200");
    await user.click(screen.getByRole("button", { name: "Continuar a revisión" }));

    expect(onContinue).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Casa Demo Escazú",
        district: "San Rafael",
        canton: "Escazú",
        monthlyRentDollars: 1200,
      }),
    );
  });
});
