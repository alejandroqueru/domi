"use client";

import Link from "next/link";
import { useState } from "react";
import { ThemedWordmark } from "@/components/brand/themed-wordmark";

const OPTIONS = [
  {
    id: "card",
    title: "Tarjeta",
    detail: "Cargue saldo con tarjeta y pague dentro de Fidu.",
  },
  {
    id: "cash",
    title: "Efectivo",
    detail: "Cargue saldo en un punto de efectivo aliado.",
  },
  {
    id: "balance",
    title: "Ya tengo dólares digitales",
    detail: "Use el saldo que ya tiene en su cuenta.",
  },
] as const;

export function PaymentPreferencesScreen() {
  const [selected, setSelected] = useState<(typeof OPTIONS)[number]["id"]>("card");

  return (
    <div className="min-h-screen bg-mist px-4 py-8 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <ThemedWordmark />
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            CONFIGURACIÓN / PAGOS
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Preferencias de pago
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            Elija cómo prefiere mover dinero en esta demo.
          </p>
        </header>

        <section className="animate-rise-delayed flex flex-col gap-3">
          {OPTIONS.map((option) => {
            const active = option.id === selected;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setSelected(option.id)}
                className={[
                  "rounded-[20px] border p-5 text-left transition-colors",
                  active
                    ? "border-signature bg-white"
                    : "border-line bg-white hover:border-signature/40 hover:bg-mist",
                ].join(" ")}
              >
                <p className="font-sans text-sm font-semibold text-forest">{option.title}</p>
                <p className="mt-1 font-sans text-sm text-muted">{option.detail}</p>
              </button>
            );
          })}
        </section>

        <Link
          href="/onboarding/domi"
          className="btn h-11 min-h-0 w-fit rounded-full border-none bg-forest px-6 font-sans text-sm font-semibold text-white hover:bg-signature"
        >
          Continuar
        </Link>
      </div>
    </div>
  );
}
