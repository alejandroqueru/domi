import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { SettingsScreen } from "@/components/settings/settings-screen";

describe("SettingsScreen", () => {
  test("shows account, payment and notification sections", () => {
    render(<SettingsScreen preferredRole="tenant" onPreferredRoleChange={() => undefined} />);

    expect(screen.getByRole("heading", { name: "Su cuenta" })).toBeInTheDocument();
    expect(screen.getByText("Preferencias de pago")).toBeInTheDocument();
    expect(screen.getByText("Notificaciones")).toBeInTheDocument();
  });

  test("lets the demo user switch preferred role", async () => {
    const user = userEvent.setup();
    const onPreferredRoleChange = vi.fn();

    render(
      <SettingsScreen preferredRole="tenant" onPreferredRoleChange={onPreferredRoleChange} />,
    );

    await user.click(screen.getByRole("button", { name: "Arrendador" }));

    expect(onPreferredRoleChange).toHaveBeenCalledWith("host");
  });
});
