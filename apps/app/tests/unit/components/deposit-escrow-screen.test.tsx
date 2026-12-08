import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { DepositEscrowScreen } from "@/components/escrow/deposit-escrow-screen";
import { demoActiveLease } from "@/lib/demo/lease";

describe("DepositEscrowScreen", () => {
  test("shows the protected deposit balance and repair status", () => {
    const lease = demoActiveLease();

    render(<DepositEscrowScreen lease={lease!} />);

    expect(screen.getByRole("heading", { name: "Domi protege su depósito" })).toBeInTheDocument();
    expect(screen.getByText("Retenido · sin descuentos aún")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Reportar un arreglo" })).toHaveAttribute(
      "href",
      "/mi-hogar/reporte",
    );
    expect(screen.getByRole("link", { name: "Revisar salida" })).toHaveAttribute(
      "href",
      "/mi-hogar/salida",
    );
  });
});
