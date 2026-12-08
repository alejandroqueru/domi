"use client";

import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import type { DemoLeaseHome } from "@/lib/demo/lease";
import { dollarsToColones } from "@/lib/demo/properties";
import { formatColones, formatDollars } from "@/lib/money/format";

type TenantHomeScreenProps = {
  lease: DemoLeaseHome | null;
};

export function TenantHomeScreen({ lease }: TenantHomeScreenProps) {
  if (!lease) {
    return (
      <AppShell active="home">
        <div className="flex max-w-3xl flex-col gap-6">
          <header className="animate-rise flex flex-col gap-1.5">
            <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
              HOGAR / PRIMERA VEZ
            </p>
            <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
              Listo cuando usted lo esté
            </h1>
            <p className="font-sans text-base leading-[22px] text-muted">
              Cuando acepte un alquiler, aquí verá su hogar, la renta y el depósito protegido por Domi.
            </p>
          </header>

          <section className="animate-rise-delayed rounded-[24px] border border-dashed border-line bg-white p-8 text-center">
            <p className="font-display text-xl font-semibold text-forest">Aún no tiene un hogar activo</p>
            <p className="mt-2 font-sans text-sm text-muted">
              Explore viviendas verificadas o abra una invitación del arrendador.
            </p>
            <Link
              href="/hub"
              className="btn mt-6 h-11 min-h-0 rounded-full border-none bg-forest px-6 font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Buscar una vivienda
            </Link>
          </section>

          <section className="rounded-[24px] border border-line bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-forest">Cómo funciona Fidu</h2>
            <ul className="mt-4 space-y-3 font-sans text-sm leading-6 text-muted">
              <li>Elija una vivienda o acepte la invitación de su arrendador.</li>
              <li>Revise, firme y pague el primer mes con el depósito protegido por Domi.</li>
              <li>Pague la renta, reporte arreglos y cierre el contrato desde Mi hogar.</li>
            </ul>
          </section>
        </div>
      </AppShell>
    );
  }

  const { property } = lease;

  return (
    <AppShell active="home">
      <div className="flex max-w-[1200px] flex-col gap-5">
        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
            HOGAR / ALQUILER ACTIVO
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
            Su hogar
          </h1>
          <p className="font-sans text-base leading-[22px] text-muted">
            {property.name} · {property.district}, {property.canton}
          </p>
        </header>

        <div className="animate-rise-delayed grid gap-4 xl:grid-cols-12">
          <div className="flex flex-col gap-4 xl:col-span-8">
            <section className="overflow-hidden rounded-[24px] border border-line bg-white">
              <div className="relative aspect-[21/9] bg-[#e2ebe6]">
                <Image
                  src={property.coverImage}
                  alt={property.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1280px) 100vw, 66vw"
                  priority
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="font-display text-xl font-semibold text-forest">{property.name}</p>
                  <p className="font-sans text-sm text-muted">
                    Anfitrión · {property.hostName} · contrato hasta {lease.leaseEndLabel}
                  </p>
                </div>
                <Link
                  href={`/hub/${property.id}`}
                  className="btn h-10 min-h-0 rounded-full border border-line bg-mist px-4 font-sans text-xs font-semibold text-forest"
                >
                  Ver vivienda
                </Link>
              </div>
            </section>

            <section className="rounded-[24px] border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-semibold text-forest">Próxima renta</h2>
                  <p className="mt-1 font-sans text-sm text-muted">{lease.nextRentDueLabel}</p>
                </div>
                <p className="font-display text-3xl font-semibold text-forest">
                  {formatDollars(lease.nextRentDollars)}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/mi-hogar/pagar-renta"
                  className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature"
                >
                  Pagar la renta
                </Link>
                <Link
                  href="/mi-hogar/reporte"
                  className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest hover:bg-mist"
                >
                  Reportar un arreglo
                </Link>
              </div>
              <p className="mt-3 font-sans text-xs text-muted">
                Puede pagar con tarjeta o con el saldo de su cuenta. El depósito no se usa para la
                renta mensual.
              </p>
            </section>

            <section className="rounded-[24px] border border-line bg-white p-5">
              <h2 className="font-display text-xl font-semibold text-forest">Actividad reciente</h2>
              <ul className="mt-4 divide-y divide-line">
                {lease.activities.map((activity) => (
                  <li key={activity.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-sans text-sm font-semibold text-forest">{activity.title}</p>
                      <p className="font-mono text-[11px] text-muted">{activity.detail}</p>
                    </div>
                    {activity.amountDollars !== undefined ? (
                      <p className="font-sans text-sm font-semibold text-forest">
                        {formatDollars(activity.amountDollars)}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="flex flex-col gap-4 xl:col-span-4">
            <section className="rounded-[24px] border border-line bg-white p-5">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.3px] text-signature">
                Protegido
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-forest">Depósito con Domi</h2>
              <p className="mt-3 font-display text-3xl font-semibold text-forest">
                {formatDollars(lease.depositProtectedDollars)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted">
                {formatColones(dollarsToColones(lease.depositProtectedDollars))}
              </p>
              <Link
                href="/deposito"
                className="btn mt-4 h-11 min-h-0 w-full rounded-full border border-line bg-mist font-sans text-sm font-semibold text-forest"
              >
                Ver depósito Domi
              </Link>
            </section>

            <section className="rounded-[24px] border border-line bg-white p-5">
              <h2 className="font-display text-xl font-semibold text-forest">Saldo disponible</h2>
              <p className="mt-3 font-display text-3xl font-semibold text-forest">
                {formatDollars(lease.walletAvailableDollars)}
              </p>
              <p className="mt-1 font-mono text-[11px] text-muted">
                ≈ {formatColones(dollarsToColones(lease.walletAvailableDollars))}
              </p>
              <button
                type="button"
                className="btn mt-4 h-11 min-h-0 w-full rounded-full border-none bg-[#88d498] font-sans text-sm font-semibold text-forest hover:bg-lime"
                disabled
                title="Disponible cuando conectemos las rampas"
              >
                Agregar fondos
              </button>
            </section>

            <section className="rounded-[24px] border border-line bg-white p-5">
              <h2 className="font-display text-lg font-semibold text-forest">Documentos</h2>
              <p className="mt-2 font-sans text-sm text-muted">
                Contrato firmado y comprobantes de pago.
              </p>
              <Link
                href={`/hub/${property.id}/confirmado`}
                className="btn mt-4 h-11 min-h-0 w-full rounded-full border border-line bg-white font-sans text-sm font-semibold text-forest hover:bg-mist"
              >
                Ver documentos del alquiler
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
