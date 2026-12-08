import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { TenantHomeScreen } from "@/components/home/tenant-home-screen";
import { demoActiveLease } from "@/lib/demo/lease";

describe("TenantHomeScreen", () => {
  test("shows the wallet hero, linked home and rent ledger", () => {
    const lease = demoActiveLease();

    render(<TenantHomeScreen lease={lease} />);

    expect(screen.getByRole("heading", { name: "Mi hogar y saldo" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Pagar renta de mayo/i })).toHaveAttribute(
      "href",
      "/mi-hogar/pagar-renta",
    );
    expect(screen.getByText("Saldo en Fidu")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Enviar renta" })).toHaveAttribute(
      "href",
      "/mi-hogar/pagar-renta",
    );
    expect(screen.getByRole("link", { name: "Reportar un arreglo" })).toHaveAttribute(
      "href",
      "/mi-hogar/reporte",
    );
    expect(screen.getByRole("button", { name: "Agregar fondos" })).toBeDisabled();
    expect(screen.getByText("Activo")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Historial de renta y depósito" })).toBeInTheDocument();
    expect(screen.getByText("Fecha")).toBeInTheDocument();
    expect(screen.getByText("Concepto")).toBeInTheDocument();
  });

  test("shows the first-run empty home when there is no lease", () => {
    render(<TenantHomeScreen lease={null} />);

    expect(screen.getByRole("heading", { name: "Mi hogar y saldo" })).toBeInTheDocument();
    expect(screen.getByText("Aún no tiene un alquiler activo.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explorar viviendas" })).toHaveAttribute("href", "/hub");
    expect(screen.getByText("Terminar la configuración")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Configurar" })).toHaveAttribute(
      "href",
      "/onboarding/pagos",
    );
    expect(screen.getByRole("link", { name: "Revisar" })).toHaveAttribute(
      "href",
      "/onboarding/domi",
    );
    expect(screen.getByText("Alquiler y pagos")).toBeInTheDocument();
  });
});
