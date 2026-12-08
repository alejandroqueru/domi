"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { LeaseView } from "@/lib/leases/types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";
import { settlementPath } from "@/lib/settlement/settlement-paths";


type DepositEscrowScreenProps = {
  lease: LeaseView;
};

export function DepositEscrowScreen({ lease }: DepositEscrowScreenProps) {
  const { property } = lease;
  const depositDollars = minorUnitsToDollars(lease.depositAmount);

  return (
    <AppShell active="escrow">
      <div className="flex max-w-[1200px] flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            DEPÓSITO CON DOMI
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Domi protege su depósito
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {property.name} · {property.district}, {property.canton}
          </p>
        </header>

        <section className="animate-rise-delayed rounded-[24px] border border-line bg-white p-6">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">ESTADO</p>
          <p className="mt-2 font-display text-3xl font-semibold text-forest">
            {formatDollars(depositDollars)}
          </p>
          <p className="mt-2 font-sans text-sm text-muted">
            Estado del alquiler: {lease.status}. El depósito solo se reparte al final según las reglas
            firmadas.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/mi-hogar"
              className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Volver a Mi hogar
            </Link>
            <Link
              href={settlementPath(lease.id)}
              className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
            >
              Cierre del depósito
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
