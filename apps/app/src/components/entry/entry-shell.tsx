import { Fragment, type ReactNode } from "react";
import { BrandHomeLink } from "@/components/brand/brand-home-link";
import { KeyIcon } from "@/components/ui/stroke-icons";
import type { EntryStepView } from "@/lib/entry/entry-steps";

type EntryShellProps = {
  roleLabel: string;
  steps: EntryStepView[];
  children: ReactNode;
};

export function EntryShell({ roleLabel, steps, children }: EntryShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-[72px]">
        <BrandHomeLink />
        <div className="flex items-center gap-2.5">
          <p className="hidden font-sans text-[13px] text-signature sm:block">
            Formalización del alquiler
          </p>
          <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1.5 font-sans text-xs font-semibold text-forest">
            {roleLabel}
          </span>
        </div>
      </header>

      <nav
        aria-label="Progreso del ingreso"
        className="flex w-full items-center justify-between gap-4 border-b border-line bg-white px-5 py-4 sm:px-[72px]"
      >
        {steps.map((step, index) => (
          <Fragment key={step.id}>
            <div data-step={step.id} className="flex shrink-0 items-center gap-2.5">
              <span
                className={[
                  "flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-[13px] font-medium",
                  step.state === "current" ? "bg-forest text-white" : "bg-[#e6f1e8] text-signature",
                ].join(" ")}
                aria-hidden
              >
                {step.state === "complete" ? "✓" : <KeyIcon className="size-3.5" />}
              </span>
              <div className="min-w-0">
                <p className="font-sans text-[15px] font-semibold text-forest">{step.label}</p>
                <p className="font-sans text-[11px] text-muted">{step.detail}</p>
              </div>
            </div>
            {index < steps.length - 1 ? (
              <div
                className={[
                  "hidden h-px min-w-8 flex-1 sm:block",
                  step.state === "complete" ? "bg-signature" : "bg-line",
                ].join(" ")}
                aria-hidden
              />
            ) : null}
          </Fragment>
        ))}
      </nav>

      <main className="flex flex-1 flex-col bg-mist">{children}</main>

      <footer className="flex items-center justify-between border-t border-line px-5 py-4 sm:px-[72px]">
        <p className="font-sans text-xs font-semibold text-forest">Fidu · Costa Rica</p>
        <p className="font-mono text-[11px] font-medium text-signature">Formalización del alquiler</p>
      </footer>
    </div>
  );
}
