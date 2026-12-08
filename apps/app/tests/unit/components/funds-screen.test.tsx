import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { FundsScreen } from "@/components/funds/funds-screen";

describe("FundsScreen", () => {
  test("shows the card purchase form with animated Domi", () => {
    render(
      <FundsScreen
        dollars={550}
        leaseId="lease-1"
        busy={false}
        error={null}
        onDollarsChange={() => undefined}
        onSubmit={async () => undefined}
        onCancelHref="/alquiler/lease-1/deposito"
      />,
    );

    expect(screen.getByRole("heading", { name: "Compre dólares digitales" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Domi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continuar con tarjeta/ })).toBeInTheDocument();
  });
});
