"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";

export function DepositEmptyScreen() {
  return (
    <AppShell active="escrow">
      <div className="flex max-w-3xl flex-col gap-5">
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

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <p className="font-sans text-sm leading-6 text-muted">
            Todavía no hay un depósito activo para mostrar. Si es inquilino, aparecerá aquí cuando
            acepte una invitación y avance al depósito. Si es anfitrión, el depósito de cada alquiler
            se sigue desde ese contrato.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/mi-hogar"
              className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Ir a Mi hogar
            </Link>
            <Link
              href="/arrendador"
              className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
            >
              Ir a Arrendador
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
