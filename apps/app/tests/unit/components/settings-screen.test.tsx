import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

vi.mock("@/lib/auth/account-summary", () => ({
  ACCOUNT_SUMMARY_EVENT: "fidu-account-summary",
  fetchAccountSummary: vi.fn().mockResolvedValue(null),
  readCachedAccountSummary: vi.fn(() => null),
}));

vi.mock("@/lib/api", () => ({
  api: {},
}));

import { SettingsScreen } from "@/components/settings/settings-screen";
import type { UserProfile } from "@/lib/auth/profile-actions";

const profile: UserProfile = {
  firstName: "Santiago",
  lastNames: "Lobo Ulloa",
  email: "slobo.coding@gmail.com",
  role: "tenant",
  documentType: "cedula",
  documentNumber: "1-2345-6789",
  photoUrl: null,
};

describe("SettingsScreen", () => {
  test("shows the payment and currency sections without notifications", () => {
    render(
      <SettingsScreen
        preferredRole="tenant"
        profile={profile}
        profileLoading={false}
        theme="light"
        onThemeChange={() => undefined}
        onSaveProfile={async () => undefined}
        onUploadPhoto={async () => undefined}
        onRemovePhoto={async () => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "Cuentas de pago" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Moneda" })).toBeInTheDocument();
    expect(screen.getByText("Apariencia")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Notificaciones" })).not.toBeInTheDocument();
  });

  test("shows editable profile fields for the signed-in user", () => {
    render(
      <SettingsScreen
        preferredRole="host"
        profile={{ ...profile, role: "host" }}
        profileLoading={false}
        theme="light"
        onThemeChange={() => undefined}
        onSaveProfile={async () => undefined}
        onUploadPhoto={async () => undefined}
        onRemovePhoto={async () => undefined}
      />,
    );

    expect(screen.getByRole("heading", { name: "Su perfil" })).toBeInTheDocument();
    expect(screen.getAllByText("SL").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Nombre")).toHaveValue("Santiago");
    expect(screen.getByLabelText("Apellidos")).toHaveValue("Lobo Ulloa");
    expect(screen.getByLabelText("Correo electrónico")).toHaveValue("slobo.coding@gmail.com");
    expect(screen.getByLabelText("Tipo de documento")).toHaveValue("cedula");
    expect(screen.getByLabelText("Número de documento")).toHaveValue("1-2345-6789");
    expect(screen.getByText("Arrendador")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Inquilino" })).not.toBeInTheDocument();
  });

  test("shows an account skeleton while the profile is loading", () => {
    render(
      <SettingsScreen
        preferredRole="tenant"
        profile={null}
        profileLoading
        theme="light"
        onThemeChange={() => undefined}
        onSaveProfile={async () => undefined}
        onUploadPhoto={async () => undefined}
        onRemovePhoto={async () => undefined}
      />,
    );

    expect(screen.getByLabelText("Cargando su perfil")).toBeInTheDocument();
    expect(screen.queryByLabelText("Nombre")).not.toBeInTheDocument();
  });

  test("saves profile changes through the provided handler", async () => {
    const user = userEvent.setup();
    const onSaveProfile = vi.fn().mockResolvedValue(undefined);

    render(
      <SettingsScreen
        preferredRole="tenant"
        profile={profile}
        profileLoading={false}
        theme="light"
        onThemeChange={() => undefined}
        onSaveProfile={onSaveProfile}
        onUploadPhoto={async () => undefined}
        onRemovePhoto={async () => undefined}
      />,
    );

    await user.clear(screen.getByLabelText("Nombre"));
    await user.type(screen.getByLabelText("Nombre"), "Ana");
    await user.click(screen.getByRole("button", { name: "Guardar perfil" }));

    expect(onSaveProfile).toHaveBeenCalledWith({
      firstName: "Ana",
      lastNames: "Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      documentType: "cedula",
      documentNumber: "1-2345-6789",
    });
  });

  test("lets the user enable dark mode", async () => {
    const user = userEvent.setup();
    const onThemeChange = vi.fn();

    render(
      <SettingsScreen
        preferredRole="tenant"
        profile={profile}
        profileLoading={false}
        theme="light"
        onThemeChange={onThemeChange}
        onSaveProfile={async () => undefined}
        onUploadPhoto={async () => undefined}
        onRemovePhoto={async () => undefined}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Oscuro" }));

    expect(onThemeChange).toHaveBeenCalledWith("dark");
  });
});
