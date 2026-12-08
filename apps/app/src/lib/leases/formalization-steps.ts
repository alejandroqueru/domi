import type {
  FormalizationPhase,
  FormalizationStepId,
  FormalizationStepState,
} from "@/lib/leases/formalization-types";

export type FormalizationStepView = {
  id: FormalizationStepId;
  label: string;
  state: FormalizationStepState;
  detail: string;
};

const LABELS: Record<FormalizationStepId, string> = {
  rules: "Reglas",
  proposal: "Propuesta",
  acceptance: "Aceptación",
  deposit: "Depósito",
};

function detailFor(state: FormalizationStepState): string {
  if (state === "complete") {
    return "Completado";
  }

  if (state === "current") {
    return "En curso";
  }

  if (state === "blocked") {
    return "Bloqueado";
  }

  return "Pendiente";
}

export function stepsForPhase(phase: FormalizationPhase): FormalizationStepView[] {
  const order: FormalizationStepId[] = ["rules", "proposal", "acceptance", "deposit"];
  const currentIndex =
    phase === "rules" || phase === "waiting_rules"
      ? 0
      : phase === "propose" || phase === "waiting_proposal"
        ? 1
        : phase === "sign" || phase === "waiting_signature"
          ? 2
          : 3;

  return order.map((id, index) => {
    let state: FormalizationStepState;

    if (id === "deposit") {
      state = phase === "agreed" ? "current" : "blocked";
    } else if (index < currentIndex) {
      state = "complete";
    } else if (index === currentIndex) {
      state = "current";
    } else {
      state = "pending";
    }

    return { id, label: LABELS[id], state, detail: detailFor(state) };
  });
}
