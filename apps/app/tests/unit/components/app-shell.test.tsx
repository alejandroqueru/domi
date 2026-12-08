import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { AppShell } from "@/components/shell/app-shell";

describe("AppShell", () => {
  test("exposes the same destinations in desktop and mobile navigation", () => {
    render(
      <AppShell active="settings">
        <p>Contenido</p>
      </AppShell>,
    );

    const desktopNav = screen.getByRole("navigation", { name: "Principal" });
    const mobileNav = screen.getByRole("navigation", { name: "Móvil" });

    expect(within(desktopNav).getByRole("link", { name: "Ajustes" })).toBeInTheDocument();
    expect(within(desktopNav).getByRole("link", { name: "Mi hogar" })).toBeInTheDocument();
    expect(within(mobileNav).getByRole("link", { name: "Ajustes" })).toBeInTheDocument();
    expect(within(mobileNav).getByRole("link", { name: "Mi hogar" })).toBeInTheDocument();
    expect(within(mobileNav).getByRole("link", { name: "Depósito" })).toBeInTheDocument();
    expect(screen.queryByText("Demo")).not.toBeInTheDocument();
  });
});
