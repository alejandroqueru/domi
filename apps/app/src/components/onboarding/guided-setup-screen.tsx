"use client";

import Link from "next/link";
import { FiduWordmark } from "@/components/brand/fidu-wordmark";
import type { AccountRole } from "@/lib/auth/create-account";

type GuidedSetupScreenProps = {
  role: AccountRole;
};

export function GuidedSetupScreen({ role }: GuidedSetupScreenProps) {
  const isHost = role === "host";

  return (
    <div className="min-h-screen bg-mist px-4 py-8 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <FiduWordmark variant="dark" />
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            CONFIGURACIÓN GUIADA
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            {isHost ? "Configure su cuenta de arrendador" : "Configure su cuenta de inquilino"}
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            Unos pasos cortos para dejar lista su cuenta demo.
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <ol className="space-y-4 font-sans text-sm text-muted">
            <li>
              <span className="font-semibold text-forest">1. Preferencias de pago</span>
              <br />
              Elija cómo prefiere pagar o recibir rentas.
            </li>
            <li>
              <span className="font-semibold text-forest">2. Cómo protege Domi el depósito</span>
              <br />
              Revise las reglas que ambas partes aceptan.
            </li>
            <li>
              <span className="font-semibold text-forest">
                {isHost ? "3. Publique su primera vivienda" : "3. Encuentre o acepte un alquiler"}
              </span>
              <br />
              {isHost
                ? "Agregue fotos, renta e invite a su inquilino."
                : "Explore el Hub o abra la invitación de su arrendador."}
            </li>
          </ol>
          <Link
            href="/onboarding/pagos"
            className="btn mt-6 h-11 min-h-0 rounded-full border-none bg-forest px-6 font-sans text-sm font-semibold text-white hover:bg-signature"
          >
            Continuar
          </Link>
        </section>
      </div>
    </div>
  );
}
