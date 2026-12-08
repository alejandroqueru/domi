"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { LeaseView } from "@/lib/leases/types";

type RepairRequestScreenProps = {
  lease: LeaseView;
};

export function RepairRequestScreen({ lease }: RepairRequestScreenProps) {
  return (
    <AppShell active="home">
      <div className="flex max-w-3xl flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">ARREGLOS</p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Reportar un arreglo
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {lease.property.name} · los reclamos de arreglo los abre el anfitrión en el backend
            (`/leases/:id/claims/repair`).
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <p className="font-sans text-sm leading-6 text-muted">
            Esta pantalla se conectará al flujo de evidencia y firma. Por ahora use Mi hogar para
            seguir el estado del alquiler.
          </p>
          <Link
            href="/mi-hogar"
            className="btn mt-6 h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
          >
            Volver a Mi hogar
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
