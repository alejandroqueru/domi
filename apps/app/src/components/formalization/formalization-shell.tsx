import type { ReactNode } from "react";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";
import { FormalizationStepper } from "@/components/formalization/formalization-stepper";
import type { FormalizationStepView } from "@/lib/leases/formalization-steps";

type FormalizationShellProps = {
  roleLabel: string;
  steps: FormalizationStepView[];
  children: ReactNode;
};

export function FormalizationShell({ roleLabel, steps, children }: FormalizationShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-[72px]">
        <ThemedWordmark />
        <div className="flex items-center gap-2.5">
          <p className="hidden font-sans text-[13px] text-signature sm:block">
            Formalización del alquiler
          </p>
          <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1.5 font-sans text-xs font-semibold text-forest">
            {roleLabel}
          </span>
        </div>
      </header>

      <FormalizationStepper steps={steps} />

      <main className="flex flex-1 flex-col bg-mist">{children}</main>

      <footer className="flex items-center justify-between border-t border-line px-5 py-4 sm:px-[72px]">
        <p className="font-sans text-xs font-semibold text-forest">Fidu · Costa Rica</p>
        <p className="font-mono text-[11px] font-medium text-signature">Formalización del alquiler</p>
      </footer>
    </div>
  );
}
