"use client";

import Link from "next/link";
import { FiduWordmark } from "@/components/brand/fidu-wordmark";

export function DomiReviewScreen() {
  return (
    <div className="min-h-screen bg-mist px-4 py-8 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <FiduWordmark variant="dark" />
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            CONFIGURACIÓN / DOMI
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Cómo protege Domi el depósito
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            El depósito queda aparte hasta el cierre del alquiler.
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <ul className="space-y-3 font-sans text-sm leading-6 text-muted">
            <li>Ni el arrendador ni Fidu pueden moverlo fuera de las reglas aceptadas.</li>
            <li>Los descuentos requieren evidencia o acuerdo de ambas partes.</li>
            <li>Si no hay reclamos al vencer el plazo, el depósito vuelve al inquilino.</li>
          </ul>
          <Link
            href="/onboarding/listo"
            className="btn mt-6 h-11 min-h-0 rounded-full border-none bg-forest px-6 font-sans text-sm font-semibold text-white hover:bg-signature"
          >
            Entendido, continuar
          </Link>
        </section>
      </div>
    </div>
  );
}
