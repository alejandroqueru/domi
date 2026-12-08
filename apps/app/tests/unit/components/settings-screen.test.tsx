import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { SettingsScreen } from "@/components/settings/settings-screen";

describe("SettingsScreen", () => {
  test("shows the square payment and alerts division before the settings list", () => {
    render(
      <SettingsScreen
        preferredRole="tenant"
        displayName="Su cuenta"
        email={null}
        onPreferredRoleChange={() => undefined}
        theme="light"
        onThemeChange={() => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "Cuentas de pago" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Moneda y avisos" })).toBeInTheDocument();
    expect(screen.getByText("Apariencia")).toBeInTheDocument();
    expect(screen.getByText("Rol preferido")).toBeInTheDocument();
    expect(screen.getByText("Notificaciones")).toBeInTheDocument();
  });

  test("lets the user switch preferred role", async () => {
    const user = userEvent.setup();
    const onPreferredRoleChange = vi.fn();

    render(
      <SettingsScreen
        preferredRole="tenant"
        displayName="Su cuenta"
        email={null}
        onPreferredRoleChange={onPreferredRoleChange}
        theme="light"
        onThemeChange={() => undefined}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Arrendador" }));

    expect(onPreferredRoleChange).toHaveBeenCalledWith("host");
  });

  test("lets the user enable dark mode", async () => {
    const user = userEvent.setup();
    const onThemeChange = vi.fn();

    render(
      <SettingsScreen
        preferredRole="tenant"
        displayName="Su cuenta"
        email={null}
        onPreferredRoleChange={() => undefined}
        theme="light"
        onThemeChange={onThemeChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Oscuro" }));

    expect(onThemeChange).toHaveBeenCalledWith("dark");
  });
});
