"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import { ShieldIcon } from "@/components/ui/stroke-icons";

export function DepositEmptyScreen() {
  return (
    <AppShell active="escrow">
      <div className="flex max-w-[1200px] flex-col gap-6">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            DEPÓSITO CON DOMI
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Domi cuida el depósito
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            En Fidu, Domi es la protección del depósito: queda aparte del alquiler hasta el cierre.
          </p>
        </header>

        <div className="animate-rise-delayed grid gap-5 lg:grid-cols-3">
          <section className="flex flex-col gap-5 rounded-[28px] bg-forest p-6 text-white lg:col-span-2">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-[#124734] px-3 py-1 font-mono text-[11px] text-white">
              <ShieldIcon className="size-3.5" />
              Domi
            </span>
            <h2 className="font-display text-[32px] font-semibold leading-tight">
              Todavía no hay un depósito activo para mostrar.
            </h2>
            <p className="max-w-xl font-sans text-sm leading-6 text-[#c7dbd1]">
              Si es inquilino, aparecerá aquí cuando acepte una invitación y complete el depósito. Si
              es anfitrión, el depósito de cada alquiler se sigue desde ese contrato.
            </p>
            <Link
              href="/mi-hogar"
              className="btn h-auto min-h-0 w-fit cursor-pointer rounded-full border-none bg-[#0a3324] px-6 py-3 font-sans text-sm font-semibold text-white hover:bg-[#124734]"
            >
              Ir a Mi hogar
            </Link>
          </section>

          <aside className="flex flex-col justify-between gap-4 rounded-[28px] border border-line bg-white p-5">
            <div>
              <p className="font-mono text-[11px] font-medium tracking-[0.65px] text-signature">
                CÓMO FUNCIONA
              </p>
              <ol className="mt-3 flex flex-col gap-3 font-sans text-sm leading-6 text-muted">
                <li>1. Acepte la invitación del anfitrión.</li>
                <li>2. Formalice y pague el depósito.</li>
                <li>3. Domi lo protege hasta el cierre.</li>
              </ol>
            </div>
            <Link
              href="/hub"
              className="font-sans text-sm font-semibold text-signature underline-offset-2 hover:underline"
            >
              Ver el Hub de ejemplo
            </Link>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
