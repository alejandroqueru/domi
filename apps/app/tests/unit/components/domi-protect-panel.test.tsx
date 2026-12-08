import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { DomiProtectPanel } from "@/components/deposit/domi-protect-panel";

describe("DomiProtectPanel", () => {
  test("shows an animated Domi with protective copy", () => {
    render(
      <DomiProtectPanel
        title="Domi protege su depósito"
        body="Su depósito se mantiene separado del alquiler, según las reglas del acuerdo."
      />,
    );

    expect(screen.getByRole("img", { name: "Domi" })).toBeInTheDocument();
    expect(screen.getByText("Domi protege su depósito")).toBeInTheDocument();
  });
});
