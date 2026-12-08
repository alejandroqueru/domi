import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { TenantHomeScreen } from "@/components/home/tenant-home-screen";
import { demoActiveLease } from "@/lib/demo/lease";

describe("TenantHomeScreen", () => {
  test("shows the active home, next rent and Domi deposit", () => {
    const lease = demoActiveLease();

    render(<TenantHomeScreen lease={lease} />);

    expect(screen.getByRole("heading", { name: "Su hogar" })).toBeInTheDocument();
    expect(screen.getByText("Próxima renta")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pagar la renta" })).toHaveAttribute(
      "href",
      "/mi-hogar/pagar-renta",
    );
    expect(screen.getByRole("heading", { name: "Depósito con Domi" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver depósito Domi" })).toHaveAttribute(
      "href",
      "/deposito",
    );
  });

  test("shows the empty first-run state when there is no lease", () => {
    render(<TenantHomeScreen lease={null} />);

    expect(screen.getByRole("heading", { name: "Listo cuando usted lo esté" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Buscar una vivienda" })).toHaveAttribute("href", "/hub");
  });
});
