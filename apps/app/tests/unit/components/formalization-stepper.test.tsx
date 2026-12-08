import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { FormalizationStepper } from "@/components/formalization/formalization-stepper";

describe("FormalizationStepper", () => {
  test("uses a line icon for blocked steps instead of an emoji lock", () => {
    render(
      <FormalizationStepper
        steps={[
          { id: "rules", label: "Reglas", state: "complete", detail: "Completado" },
          { id: "proposal", label: "Propuesta", state: "current", detail: "En curso" },
          { id: "acceptance", label: "Aceptación", state: "pending", detail: "Pendiente" },
          { id: "deposit", label: "Depósito", state: "blocked", detail: "Bloqueado" },
        ]}
      />,
    );

    expect(screen.getByLabelText("Paso bloqueado")).toBeInTheDocument();
    expect(screen.queryByText("🔒")).not.toBeInTheDocument();
    expect(screen.getByText("Depósito")).toBeInTheDocument();
    expect(screen.getByText("Bloqueado")).toBeInTheDocument();
  });
});
