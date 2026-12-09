import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

vi.mock("@/lib/auth/account-summary", () => ({
  fetchAccountSummary: vi.fn().mockResolvedValue(null),
  readCachedAccountSummary: vi.fn(() => null),
}));

vi.mock("@/lib/api", () => ({
  api: {},
}));

import { SettingsScreen } from "@/components/settings/settings-screen";

describe("SettingsScreen", () => {
  test("shows the square payment and alerts division before the settings list", () => {
    render(
      <SettingsScreen
        preferredRole="tenant"
        displayName="Santiago Lobo Ulloa"
        email="slobo.coding@gmail.com"
        profileLoading={false}
        theme="light"
        onThemeChange={() => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "Cuentas de pago" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Moneda" })).toBeInTheDocument();
    expect(screen.getByText("Apariencia")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Notificaciones" })).not.toBeInTheDocument();
    expect(screen.queryByText(/Avisos de descuentos/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Recordatorios de renta/i)).not.toBeInTheDocument();
  });

  test("shows the account role as read-only without a switcher", () => {
    render(
      <SettingsScreen
        preferredRole="host"
        displayName="Santiago Lobo Ulloa"
        email="slobo.coding@gmail.com"
        profileLoading={false}
        theme="light"
        onThemeChange={() => undefined}
      />,
    );

    expect(screen.queryByRole("heading", { name: "Rol preferido" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Inquilino" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Arrendador" })).not.toBeInTheDocument();
    expect(screen.getByText("Arrendador")).toBeInTheDocument();
    expect(
      screen.getByText("El rol se elige al crear la cuenta y define su panel inicial."),
    ).toBeInTheDocument();
  });

  test("shows an account skeleton while the profile is loading", () => {
    render(
      <SettingsScreen
        preferredRole="tenant"
        displayName="Su cuenta"
        email={null}
        profileLoading
        theme="light"
        onThemeChange={() => undefined}
      />,
    );

    expect(screen.getByLabelText("Cargando su perfil")).toBeInTheDocument();
    expect(screen.queryByText("Su cuenta")).not.toBeInTheDocument();
    expect(screen.queryByText("Correo no guardado en este dispositivo")).not.toBeInTheDocument();
  });

  test("lets the user enable dark mode", async () => {
    const user = userEvent.setup();
    const onThemeChange = vi.fn();

    render(
      <SettingsScreen
        preferredRole="tenant"
        displayName="Santiago Lobo Ulloa"
        email="slobo.coding@gmail.com"
        profileLoading={false}
        theme="light"
        onThemeChange={onThemeChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Oscuro" }));

    expect(onThemeChange).toHaveBeenCalledWith("dark");
  });
});
