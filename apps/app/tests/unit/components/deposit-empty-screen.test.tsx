import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { DepositEmptyScreen } from "@/components/escrow/deposit-empty-screen";

describe("DepositEmptyScreen", () => {
  test("explains Domi without forcing a missing lease into a 404", () => {
    render(<DepositEmptyScreen />);

    expect(screen.getByRole("heading", { name: "Domi cuida el depósito" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Todavía no hay un depósito activo/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a Mi hogar" })).toHaveAttribute("href", "/mi-hogar");
    expect(screen.queryByRole("link", { name: "Ir a Arrendador" })).not.toBeInTheDocument();
  });
});

