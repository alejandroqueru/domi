import { render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

const fetchAccountSummary = vi.fn();
const readCachedAccountSummary = vi.fn(() => null);

vi.mock("@/lib/auth/account-summary", () => ({
  ACCOUNT_SUMMARY_EVENT: "fidu-account-summary",
  fetchAccountSummary,
  readCachedAccountSummary,
}));

vi.mock("@/lib/api", () => ({
  api: {},
}));

describe("AppShell", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    fetchAccountSummary.mockReset();
    fetchAccountSummary.mockResolvedValue(null);
    readCachedAccountSummary.mockReset();
    readCachedAccountSummary.mockReturnValue(null);
  });

  test("exposes the same destinations in desktop and mobile navigation", async () => {
    window.sessionStorage.setItem("fidu_preferred_role", "tenant");
    fetchAccountSummary.mockResolvedValue({
      displayName: "Santiago Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      role: "tenant",
      photoUrl: null,
    });

    const { AppShell } = await import("@/components/shell/app-shell");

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


  test("shows a profile skeleton until the account summary loads", async () => {
    let resolveSummary: (value: unknown) => void = () => undefined;
    fetchAccountSummary.mockReturnValue(
      new Promise((resolve) => {
        resolveSummary = resolve;
      }),
    );

    const { AppShell } = await import("@/components/shell/app-shell");

    render(
      <AppShell active="settings">
        <p>Contenido</p>
      </AppShell>,
    );

    expect(screen.getByLabelText("Cargando su cuenta")).toBeInTheDocument();
    expect(screen.queryByText("Su cuenta")).not.toBeInTheDocument();

    resolveSummary({
      displayName: "Santiago Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      role: "host",
      photoUrl: null,
    });

    await waitFor(() => {
      expect(screen.getByText("Santiago Lobo Ulloa")).toBeInTheDocument();
    });

    expect(screen.getByText("SL")).toBeInTheDocument();
    expect(screen.getAllByText("Arrendador").length).toBeGreaterThan(0);
    expect(screen.queryByLabelText("Cargando su cuenta")).not.toBeInTheDocument();
  });

  test("shows the profile photo in the sidebar instead of initials", async () => {
    fetchAccountSummary.mockResolvedValue({
      displayName: "Santiago Lobo Ulloa",
      email: "slobo.coding@gmail.com",
      role: "tenant",
      photoUrl: "https://files.example/photo.jpg",
    });

    const { AppShell } = await import("@/components/shell/app-shell");

    render(
      <AppShell active="settings">
        <p>Contenido</p>
      </AppShell>,
    );

    await waitFor(() => {
      expect(screen.getByRole("img", { name: "Foto de Santiago Lobo Ulloa" })).toHaveAttribute(
        "src",
        "https://files.example/photo.jpg",
      );
    });

    expect(screen.queryByText("SL")).not.toBeInTheDocument();
  });

  test("shows host navigation from the preferred role before the profile loads", async () => {
    window.sessionStorage.setItem("fidu_preferred_role", "host");
    fetchAccountSummary.mockReturnValue(new Promise(() => undefined));

    const { AppShell } = await import("@/components/shell/app-shell");

    render(
      <AppShell active="portfolio">
        <p>Contenido</p>
      </AppShell>,
    );

    const desktopNav = screen.getByRole("navigation", { name: "Principal" });

    expect(within(desktopNav).getByRole("link", { name: "Arrendador" })).toBeInTheDocument();
  });
});
