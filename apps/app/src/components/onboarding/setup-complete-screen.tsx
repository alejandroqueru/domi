"use client";

import Link from "next/link";
import { FiduWordmark } from "@/components/brand/fidu-wordmark";
import type { AccountRole } from "@/lib/auth/create-account";

type SetupCompleteScreenProps = {
  role: AccountRole;
};

export function SetupCompleteScreen({ role }: SetupCompleteScreenProps) {
  const isHost = role === "host";

  return (
    <div className="min-h-screen bg-mist px-4 py-8 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <FiduWordmark variant="dark" />
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            CONFIGURACIÓN / LISTO
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Su cuenta está lista
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {isHost
              ? "Publique una vivienda o revise su portafolio."
              : "Explore viviendas o abra Mi hogar cuando tenga un alquiler."}
          </p>
        </header>

        <section className="animate-rise-delayed flex flex-wrap gap-3">
          <Link
            href={isHost ? "/arrendador" : "/hub"}
            className="btn h-11 min-h-0 rounded-full border-none bg-forest px-6 font-sans text-sm font-semibold text-white hover:bg-signature"
          >
            {isHost ? "Ir a Arrendador" : "Ir al Hub"}
          </Link>
          <Link
            href={isHost ? "/arrendador/nueva" : "/mi-hogar"}
            className="btn h-11 min-h-0 rounded-full border border-line bg-white px-6 font-sans text-sm font-semibold text-forest"
          >
            {isHost ? "Agregar vivienda" : "Ver Mi hogar"}
          </Link>
        </section>
      </div>
    </div>
  );
}
