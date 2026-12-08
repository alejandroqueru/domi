import type { EntryPhase } from "@/lib/entry/entry-phase";

export type EntryStepView = {
  id: "deposit" | "entry";
  label: string;
  state: "complete" | "current";
  detail: string;
};

export function stepsForEntryPhase(phase: EntryPhase): EntryStepView[] {
  const entryComplete = phase === "tenant_confirmed";

  return [
    {
      id: "deposit",
      label: "Depósito confirmado",
      state: "complete",
      detail: "Completado",
    },
    {
      id: "entry",
      label: "Ingreso a la vivienda",
      state: entryComplete ? "complete" : "current",
      detail: entryComplete ? "Completado" : "En curso",
    },
  ];
}
