"use client";

import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import { ShieldIcon } from "@/components/ui/stroke-icons";
import { leaseStatusLabel } from "@/lib/leases/lease-labels";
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
  const rentDollars = minorUnitsToDollars(lease.rentAmount);

  return (
    <AppShell active="escrow">
      <div className="flex max-w-[1200px] flex-col gap-6">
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

        <div className="animate-rise-delayed grid gap-5 lg:grid-cols-3">
          <section className="flex flex-col gap-6 rounded-[28px] bg-forest p-6 text-white lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-sans text-sm text-sage">Depósito protegido</p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#124734] px-3 py-1 font-mono text-[11px] text-white">
                <ShieldIcon className="size-3.5" />
                Domi
              </span>
            </div>

            <div>
              <p className="font-display text-[44px] font-bold leading-[50px] tracking-[-0.75px]">
                {formatDollars(depositDollars)}
              </p>
              <p className="mt-1 font-mono text-[13px] text-sage">
                Separado de la renta mensual de {formatDollars(rentDollars)}
              </p>
            </div>

            <p className="max-w-xl font-sans text-sm leading-6 text-[#c7dbd1]">
              El dinero queda bajo las reglas firmadas. Nadie lo mueve solo: se reparte al cierre del
              alquiler, o antes si hay un acuerdo o una decisión con evidencia.
            </p>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/mi-hogar"
                className="btn h-auto min-h-0 rounded-full border-none bg-[#88d498] px-6 py-3 font-sans text-sm font-semibold text-forest hover:bg-lime"
              >
                Volver a Mi hogar
              </Link>
              <Link
                href={settlementPath(lease.id)}
                className="btn h-auto min-h-0 rounded-full border border-white/20 bg-[#124734] px-6 py-3 font-sans text-sm font-semibold text-white hover:bg-[#0f3d2c]"
              >
                Cierre del depósito
              </Link>
            </div>
          </section>

          <aside className="flex flex-col gap-3 rounded-[28px] border border-line bg-white p-5">
            <p className="font-mono text-[11px] font-medium tracking-[0.65px] text-signature">
              ESTADO DEL ALQUILER
            </p>
            <p className="font-display text-2xl font-semibold text-forest">
              {leaseStatusLabel(lease.status)}
            </p>
            <p className="font-sans text-sm leading-6 text-muted">
              Mientras el alquiler esté activo, el depósito permanece protegido. Al final verá el
              reparto según inventario, reclamos y reglas.
            </p>
          </aside>
        </div>

        <section className="animate-rise-late grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Separado de la renta",
              body: "El depósito no se usa para pagar meses de alquiler. Cada cuota se gestiona aparte.",
            },
            {
              title: "Solo con reglas firmadas",
              body: "Cualquier movimiento sigue lo que ambas partes aceptaron al formalizar el contrato.",
            },
            {
              title: "Cierre con evidencia",
              body: "Al salir, el inventario y los reclamos definen cómo se reparte el monto protegido.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-[20px] border border-line bg-white p-5"
            >
              <h2 className="font-display text-lg font-semibold text-forest">{item.title}</h2>
              <p className="mt-2 font-sans text-sm leading-6 text-muted">{item.body}</p>
            </article>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
