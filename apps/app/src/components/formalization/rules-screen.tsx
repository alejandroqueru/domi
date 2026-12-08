"use client";

import { DomiProtectCard } from "@/components/formalization/domi-protect-card";
import { FormalizationShell } from "@/components/formalization/formalization-shell";
import type { FormalizationLease } from "@/lib/leases/formalization-types";
import { stepsForPhase } from "@/lib/leases/formalization-steps";

const RULES = [
  {
    title: "Custodia del depósito",
    body: "Domi mantiene su depósito separado del alquiler.",
  },
  {
    title: "Deducciones",
    body: "Cualquier deducción debe estar respaldada y contar con la aprobación de ambas partes.",
  },
  {
    title: "Si hay un desacuerdo",
    body: "El monto en disputa permanece protegido hasta que se resuelva.",
  },
  {
    title: "Devolución del saldo",
    body: "Al finalizar el alquiler, se revisa el depósito y se devuelve el saldo que corresponda.",
  },
] as const;

type RulesScreenProps = {
  lease: FormalizationLease;
  busy: boolean;
  error: string | null;
  onConfirm: () => Promise<void>;
};

export function RulesScreen({ lease, busy, error, onConfirm }: RulesScreenProps) {
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;

  return (
    <FormalizationShell roleLabel="Persona inquilina" steps={stepsForPhase("rules")}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">INVITACIÓN ACEPTADA</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[50px] sm:leading-[57px]">
            Revise las reglas del depósito
          </h1>
          <p className="font-sans text-base text-muted">
            Conozca cómo se protege su depósito antes de firmar el acuerdo.
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-6 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-[25px] font-semibold text-forest">
              Reglas de protección
            </h2>
            <ol className="flex flex-col gap-4">
              {RULES.map((rule, index) => (
                <li key={rule.title}>
                  {index > 0 ? <div className="mb-4 h-px bg-line" /> : null}
                  <div className="flex gap-3.5">
                    <span className="flex h-[30px] w-[34px] shrink-0 items-center justify-center rounded-[9px] bg-[#e6f1e8] font-mono text-[11px] font-medium text-signature">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-sans text-base font-semibold text-forest">{rule.title}</p>
                      <p className="mt-1 font-sans text-[15px] leading-[21px] text-muted">
                        {rule.body}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <aside className="flex w-full flex-col gap-3.5 lg:w-[390px] lg:shrink-0">
            <section className="flex flex-col gap-3.5 rounded-[20px] bg-forest p-[23px] text-white">
              <h2 className="font-display text-[23px] font-semibold">Confirme la lectura</h2>
              <p className="font-sans text-[15px] leading-[21px] text-[#c6e3d3]">
                Así deja constancia de que revisó las reglas. Esto no firma el acuerdo ni realiza un
                cobro.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={onConfirm}
                className="btn h-12 min-h-0 w-full rounded-full border-none bg-[#a8e9ad] font-sans text-[15px] font-semibold text-forest hover:bg-lime disabled:opacity-70"
              >
                {busy ? "Confirmando…" : "Confirmar lectura"}
                <span aria-hidden className="ml-2">
                  →
                </span>
              </button>
              <div className="h-px bg-[#356451]" />
              <div>
                <p className="font-sans text-[13px] font-semibold">Depósito bloqueado</p>
                <p className="mt-1 font-sans text-xs text-[#c6e3d3]">
                  Podrá hacer el depósito cuando ambas partes firmen y el acuerdo quede registrado.
                </p>
              </div>
              {error ? (
                <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
                  {error}
                </p>
              ) : null}
            </section>
            <DomiProtectCard />
          </aside>
        </div>
      </div>
    </FormalizationShell>
  );
}
