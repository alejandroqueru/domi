import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { LoginForm } from "@/components/auth/login-form";

describe("LoginForm", () => {
  test("asks for a verification code after a valid email", async () => {
    const user = userEvent.setup();
    const onRequestCode = vi.fn().mockResolvedValue(undefined);

    render(<LoginForm onRequestCode={onRequestCode} onVerifyCode={vi.fn()} onWalletSignIn={vi.fn()} />);

    await user.type(screen.getByLabelText("Correo electrónico"), "mateo@fidu.cr");
    await user.click(screen.getByRole("button", { name: "Enviar código" }));

    expect(onRequestCode).toHaveBeenCalledWith("mateo@fidu.cr");
    expect(await screen.findByLabelText("Código de verificación")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeInTheDocument();
  });

  test("shows a Spanish error when the email is empty", async () => {
    const user = userEvent.setup();

    render(<LoginForm onRequestCode={vi.fn()} onVerifyCode={vi.fn()} onWalletSignIn={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Enviar código" }));

    expect(screen.getByText("Ingrese su correo electrónico.")).toBeInTheDocument();
  });

  test("offers a linked-account sign-in option", () => {
    render(<LoginForm onRequestCode={vi.fn()} onVerifyCode={vi.fn()} onWalletSignIn={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Iniciar sesión con una cuenta vinculada" })).toBeInTheDocument();
  });

  test("does not offer Google or Passkey sign-in", () => {
    render(<LoginForm onRequestCode={vi.fn()} onVerifyCode={vi.fn()} onWalletSignIn={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "Google" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Passkey" })).not.toBeInTheDocument();
  });

  test("links new visitors to create an account", () => {
    render(<LoginForm onRequestCode={vi.fn()} onVerifyCode={vi.fn()} onWalletSignIn={vi.fn()} />);

    expect(screen.getByRole("link", { name: "Crear una cuenta" })).toHaveAttribute("href", "/crear-cuenta");
  });

  test("keeps the email field rounded", () => {
    render(<LoginForm onRequestCode={vi.fn()} onVerifyCode={vi.fn()} onWalletSignIn={vi.fn()} />);

    expect(screen.getByLabelText("Correo electrónico").className).toMatch(/rounded-\[10px\]/);
    expect(screen.getByLabelText("Correo electrónico").className).not.toContain("rounded-none");
  });

  test("clears the email when the user chooses another address", async () => {
    const user = userEvent.setup();
    const onUseAnotherEmail = vi.fn();

    render(
      <LoginForm
        initialEmail="lobo09.slu@gmail.com"
        initialStep="code"
        onRequestCode={vi.fn()}
        onVerifyCode={vi.fn()}
        onWalletSignIn={vi.fn()}
        onUseAnotherEmail={onUseAnotherEmail}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Usar otro correo" }));

    expect(screen.getByLabelText("Correo electrónico")).toHaveValue("");
    expect(onUseAnotherEmail).toHaveBeenCalledOnce();
  });
});

