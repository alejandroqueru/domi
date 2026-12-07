import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { CreateAccountForm } from "@/components/auth/create-account-form";

describe("CreateAccountForm", () => {
  test("selects tenant by default", () => {
    render(<CreateAccountForm onSubmit={vi.fn()} />);

    expect(screen.getByRole("radio", { name: /Soy inquilino/i })).toBeChecked();
  });

  test("lets the user switch to host", async () => {
    const user = userEvent.setup();

    render(<CreateAccountForm onSubmit={vi.fn()} />);

    await user.click(screen.getByRole("radio", { name: /Soy anfitrión/i }));

    expect(screen.getByRole("radio", { name: /Soy anfitrión/i })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Soy inquilino/i })).not.toBeChecked();
  });

  test("submits a complete form with the chosen role", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<CreateAccountForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Nombre completo"), "Mateo Vargas");
    await user.type(screen.getByLabelText("Cédula / DIMEX / Pasaporte"), "1-1642-0891");
    await user.type(screen.getByLabelText("Correo electrónico"), "mateo@fidu.cr");
    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(onSubmit).toHaveBeenCalledWith({
      role: "tenant",
      fullName: "Mateo Vargas",
      documentNumber: "1-1642-0891",
      email: "mateo@fidu.cr",
    });
  });

  test("shows field errors when required values are missing", async () => {
    const user = userEvent.setup();

    render(<CreateAccountForm onSubmit={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(screen.getByText("Ingrese su nombre completo.")).toBeInTheDocument();
    expect(screen.getByText("Ingrese su cédula, DIMEX o pasaporte.")).toBeInTheDocument();
    expect(screen.getByText("Ingrese su correo electrónico.")).toBeInTheDocument();
  });

  test("explains that a code arrives by email instead of a password", () => {
    render(<CreateAccountForm onSubmit={vi.fn()} />);

    expect(screen.getByText(/Le enviaremos un código a su correo/i)).toBeInTheDocument();
  });
});
