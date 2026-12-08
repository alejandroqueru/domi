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
      [],
    );
  });

  test("prefills the form from a saved draft", () => {
    render(
      <AddPropertyScreen
        initial={{
          name: "Apartamento Escazú Centro",
          district: "San Rafael",
          canton: "Escazú",
          province: "San José",
          monthlyRentDollars: 20,
          depositDollars: 20,
          bedrooms: 2,
          bathrooms: 1,
          description: "Amueblado cerca de Multiplaza.",
        }}
        onContinue={() => undefined}
      />,
    );

    expect(screen.getByLabelText("Nombre de la vivienda")).toHaveValue("Apartamento Escazú Centro");
    expect(screen.getByLabelText("Distrito")).toHaveValue("San Rafael");
    expect(screen.getByLabelText("Cantón")).toHaveValue("Escazú");
    expect(screen.getByLabelText("Provincia")).toHaveValue("San José");
    expect(screen.getByLabelText("Renta mensual")).toHaveValue(20);
    expect(screen.getByLabelText("Depósito (por defecto = 1 renta)")).toHaveValue(20);
    expect(screen.getByLabelText("Descripción")).toHaveValue("Amueblado cerca de Multiplaza.");
  });

  test("lets the host attach property photos before review", async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    const photo = new File(["sala"], "sala.jpg", { type: "image/jpeg" });

    render(<AddPropertyScreen onContinue={onContinue} />);

    await user.type(screen.getByLabelText("Nombre de la vivienda"), "Casa Demo Escazú");
    await user.type(screen.getByLabelText("Distrito"), "San Rafael");
    await user.type(screen.getByLabelText("Cantón"), "Escazú");
    await user.type(screen.getByLabelText("Renta mensual"), "20");
    await user.upload(screen.getByLabelText("Fotos de la vivienda"), photo);
    await user.click(screen.getByRole("button", { name: "Continuar a revisión" }));

    expect(screen.getByRole("img", { name: "Vista previa de sala.jpg" })).toBeInTheDocument();
    expect(screen.getByText("1 de 10 fotos seleccionadas")).toBeInTheDocument();
    expect(screen.queryByText(/No file chosen/i)).not.toBeInTheDocument();
    expect(onContinue).toHaveBeenCalledWith(expect.objectContaining({ name: "Casa Demo Escazú" }), [photo]);
  });
});
