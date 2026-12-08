import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { EntryShell } from "@/components/entry/entry-shell";
import { stepsForEntryPhase } from "@/lib/entry/entry-steps";

describe("EntryShell", () => {
  test("anchors the entry step to the right of the stepper", () => {
    render(
      <EntryShell roleLabel="Persona propietaria" steps={stepsForEntryPhase("host_register")}>
        <p>Contenido</p>
      </EntryShell>,
    );

    const progress = screen.getByRole("navigation", { name: "Progreso del ingreso" });
    const entryStep = screen.getByText("Ingreso a la vivienda").closest("[data-step]");

    expect(progress.className).toMatch(/justify-between/);
    expect(entryStep).toHaveAttribute("data-step", "entry");
    expect(entryStep?.className).toMatch(/shrink-0/);
  });
});
