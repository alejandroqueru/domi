"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";

export function HubScreen() {
  return (
    <AppShell active="hub">
      <div className="flex max-w-3xl flex-col gap-6">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            PRÓXIMA FUNCIÓN
          </p>
          <h1 className="font-display text-[28px] font-semibold tracking-[-0.25px] text-forest">
            Hub de alquileres
          </h1>
          <p className="font-sans text-sm text-muted">
            Esta vista es solo una anticipación. Por ahora los alquileres empiezan con una
            invitación directa del anfitrión.
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-forest">¿Cómo entra a un hogar?</h2>
          <p className="mt-2 font-sans text-sm leading-6 text-muted">
            Si es inquilino, abra el enlace o el código QR que le envió su anfitrión. Si es anfitrión,
            publique una vivienda y genere la invitación desde su portafolio.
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
