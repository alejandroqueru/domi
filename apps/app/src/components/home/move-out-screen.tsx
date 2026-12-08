"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { LeaseView } from "@/lib/leases/types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type MoveOutScreenProps = {
  lease: LeaseView;
};

export function MoveOutScreen({ lease }: MoveOutScreenProps) {
  return (
    <AppShell active="home">
      <div className="flex max-w-3xl flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">SALIDA</p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Cierre del depósito
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {lease.property.name} · depósito {formatDollars(minorUnitsToDollars(lease.depositAmount))}
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <p className="font-sans text-sm leading-6 text-muted">
            La liquidación usa `/leases/:id/settlement` y las firmas separadas de cada parte. Se
            conectará aquí en el siguiente paso.
          </p>
          <Link
            href="/deposito"
            className="btn mt-6 h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
          >
            Ver depósito Domi
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
