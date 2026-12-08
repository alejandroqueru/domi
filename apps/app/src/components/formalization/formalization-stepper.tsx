import type { FormalizationStepView } from "@/lib/leases/formalization-steps";

type FormalizationStepperProps = {
  steps: FormalizationStepView[];
};

function StepGlyph({ state, index }: { state: FormalizationStepView["state"]; index: number }) {
  if (state === "complete") {
    return <span aria-hidden>✓</span>;
  }

  if (state === "blocked") {
    return (
      <svg
        viewBox="0 0 16 16"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-label="Paso bloqueado"
      >
        <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
        <path d="M5.5 7V5.4a2.5 2.5 0 0 1 5 0V7" strokeLinecap="round" />
      </svg>
    );
  }

  return <span aria-hidden>{index + 1}</span>;
}

export function FormalizationStepper({ steps }: FormalizationStepperProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line bg-white px-5 py-4 sm:gap-4 sm:px-[72px]">
      {steps.map((step, index) => (
        <div key={step.id} className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={[
                "flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-[13px] font-medium",
                step.state === "current"
                  ? "bg-forest text-white"
                  : step.state === "complete"
                    ? "bg-[#e6f1e8] text-signature"
                    : "border border-line bg-mist text-muted",
              ].join(" ")}
            >
              <StepGlyph state={step.state} index={index} />
            </span>
            <div className="min-w-0">
              <p
                className={[
                  "font-sans text-[15px] font-semibold",
                  step.state === "pending" || step.state === "blocked" ? "text-muted" : "text-forest",
                ].join(" ")}
              >
                {step.label}
              </p>
              <p className="font-sans text-[11px] text-muted">{step.detail}</p>
            </div>
          </div>
          {index < steps.length - 1 ? (
            <div
              className={[
                "hidden h-px min-w-4 flex-1 sm:block",
                step.state === "complete" ? "bg-signature" : "bg-line",
              ].join(" ")}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}
