"use client";

import { canPayRent, type LeaseStatus } from "@domi/domain";
import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import { leaseStatusLabel } from "@/lib/leases/lease-labels";
import type { TenantHomeView } from "@/lib/leases/types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";
import {
  formatDueLong,
  formatLeaseDateRange,
  monthTitle,
  rentMonthPath,
} from "@/lib/rent/rent-format";
import { rentStatusLabel } from "@/lib/rent/rent-labels";

type TenantHomeScreenProps = {
  home: TenantHomeView | null;
};

function coverUrl(photos: TenantHomeView["lease"]["property"]["photos"]): string | null {
  const sorted = [...photos].sort((left, right) => left.position - right.position);

  return sorted[0]?.url ?? null;
}

function isFormalized(lease: TenantHomeView["lease"]): boolean {
  return Boolean(lease.chainAgreedAt);
}

function awaitsTenantSignature(lease: TenantHomeView["lease"]): boolean {
  return lease.status === "aceptado" && !lease.chainAgreedAt && Boolean(lease.chainProposedAt);
}

function rentActionsAvailable(status: string): boolean {
  return canPayRent(status as LeaseStatus);
}

export function TenantHomeScreen({ home }: TenantHomeScreenProps) {
  if (!home) {
    return (
      <AppShell active="home">
        <div className="flex max-w-[1200px] flex-col gap-5">
          <header className="animate-rise flex flex-col gap-1.5">
            <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
              HOGAR DEL INQUILINO
            </p>
            <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
              Mi hogar y saldo
            </h1>
            <p className="font-sans text-base leading-[22px] text-muted">
              Cuando acepte una invitación de alquiler, verá aquí su hogar, renta y depósito.
            </p>
          </header>

          <div className="animate-rise-delayed flex flex-col gap-4 lg:flex-row">
            <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[21px] bg-forest p-6 text-white">
              <p className="font-mono text-xs font-medium tracking-[0.65px] text-lime">
                SU PRÓXIMO HOGAR
              </p>
              <h2 className="font-display text-[34px] font-semibold leading-[46px]">
                Aún no tiene un alquiler activo.
              </h2>
              <p className="font-sans text-base leading-[22px] text-[#c7dbd1]">
                Pídale a su anfitrión el enlace de invitación. Al aceptarlo, su alquiler aparecerá aquí.
              </p>
            </section>

            <aside className="flex w-full shrink-0 flex-col gap-3 rounded-[21px] border border-line bg-white p-[21px] lg:w-[318px]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-forest">
                  Terminar la configuración
                </h2>
                <span className="rounded-full bg-[#eaf2ed] px-2.5 py-1 font-sans text-xs font-semibold text-forest">
                  1 de 3
                </span>
              </div>
              <div className="h-px bg-line" />
              <div className="flex items-center justify-between gap-3">
                <p className="font-sans text-sm font-semibold text-forest">Preferencias de pago</p>
                <Link
                  href="/onboarding/pagos"
                  className="btn h-11 min-h-0 rounded-full border border-line bg-white px-[17px] font-sans text-sm font-semibold text-forest"
                >
                  Configurar
                </Link>
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="font-sans text-sm font-semibold text-forest">Revisar Domi</p>
                <Link
                  href="/onboarding/domi"
                  className="btn h-11 min-h-0 rounded-full border border-line bg-white px-[17px] font-sans text-sm font-semibold text-forest"
                >
                  Revisar
                </Link>
              </div>
              <p className="font-sans text-[13px] leading-[18px] text-muted">
                Opcional. Puede retomarlo cuando quiera.
              </p>
            </aside>
          </div>

          <section className="animate-rise-late rounded-[21px] border border-line bg-white p-6">
            <h2 className="font-display text-[21px] font-semibold text-forest">Alquiler y pagos</h2>
            <p className="mt-3 font-sans text-base leading-[22px] text-muted">
              Todavía no hay actividad. Aquí verá comprobantes de renta y novedades del depósito.
            </p>
          </section>
        </div>
      </AppShell>
    );
  }

  const { lease, nextRent } = home;
  const { property } = lease;
  const formalized = isFormalized(lease);
  const awaitingSignature = awaitsTenantSignature(lease);
  const canUseRent = rentActionsAvailable(lease.status);
  const rentDollars = minorUnitsToDollars(nextRent?.amount ?? lease.rentAmount);
  const depositDollars = minorUnitsToDollars(lease.depositAmount);
  const imageUrl = coverUrl(property.photos);
  const nextMonth = nextRent ? monthTitle(nextRent.month) : null;
  const payRentLabel = nextMonth
    ? `Pagar renta de ${nextMonth} (${formatDollars(rentDollars)})`
    : `Renta mensual (${formatDollars(rentDollars)})`;
  const showFormalization =
    lease.status === "invitado" || (lease.status === "aceptado" && !lease.chainAgreedAt);

  return (
    <AppShell active="home">
      <div className="flex max-w-[1200px] flex-col gap-6">
        <header className="animate-rise flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.25px] text-forest">
              Mi hogar y saldo
            </h1>
            <p className="mt-1 font-sans text-sm text-muted">
              Alquiler · {property.name}
            </p>
          </div>
          {canUseRent && nextRent ? (
            <Link
              href="/mi-hogar/pagar-renta"
              className="btn h-auto min-h-0 gap-1 rounded-full border-none bg-forest px-6 py-2.5 font-sans text-sm font-semibold tracking-[0.1px] text-white hover:bg-signature"
            >
              <PayIcon />
              {payRentLabel}
            </Link>
          ) : null}
        </header>

        <div className="animate-rise-delayed grid gap-6 lg:grid-cols-3">
          <section className="flex flex-col gap-8 rounded-[28px] bg-forest p-6 text-white lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-sans text-sm text-sage">Depósito protegido</p>
              <span className="rounded-full border border-white/15 bg-[#124734] px-3 py-1 font-mono text-[11px] text-white">
                Domi
              </span>
            </div>

            <div>
              <p className="font-display text-[44px] font-bold leading-[50px] tracking-[-0.75px]">
                {formatDollars(depositDollars)}
              </p>
              <p className="mt-1 font-mono text-[13px] text-sage">
                Renta mensual {formatDollars(minorUnitsToDollars(lease.rentAmount))} · día {lease.paymentDay}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {showFormalization ? (
                <Link
                  href={`/alquiler/${lease.id}/formalizacion`}
                  className="btn h-auto min-h-0 rounded-full border-none bg-[#88d498] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-forest hover:bg-lime"
                >
                  Continuar formalización
                </Link>
              ) : null}
              {formalized ? (
                <>
                  {canUseRent ? (
                    <>
                      <Link
                        href={`/alquiler/${lease.id}/renta`}
                        className="btn h-auto min-h-0 rounded-full border-none bg-[#88d498] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-forest hover:bg-lime"
                      >
                        Enviar renta
                      </Link>
                      <Link
                        href={`/alquiler/${lease.id}/reclamos`}
                        className="btn h-auto min-h-0 rounded-full border border-white/20 bg-[#124734] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-white hover:bg-[#0f3d2c]"
                      >
                        Ver reclamos
                      </Link>
                    </>
                  ) : null}
                  <Link
                    href={`/alquiler/${lease.id}/deposito`}
                    className="btn h-auto min-h-0 rounded-full border border-white/20 bg-[#124734] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-white hover:bg-[#0f3d2c]"
                  >
                    Ver depósito
                  </Link>
                </>
              ) : awaitingSignature ? (
                <Link
                  href={`/alquiler/${lease.id}/formalizacion`}
                  className="btn h-auto min-h-0 rounded-full border border-white/20 bg-[#124734] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-white hover:bg-[#0f3d2c]"
                >
                  Firme para ver el depósito
                </Link>
              ) : null}
            </div>
          </section>

          <article className="flex flex-col gap-2 rounded-[28px] border border-line bg-white p-[17px]">
            <div className="relative h-36 overflow-hidden rounded-2xl bg-[#e2ebe6]">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={property.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 320px"
                  priority
                  unoptimized
                />
              ) : null}
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-forest">{property.name}</h2>
                <span className="rounded-full bg-[#d2f4e5] px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest">
                  {leaseStatusLabel(lease.status, { awaitingTenantSignature: awaitingSignature })}
                </span>
              </div>
              <p className="font-sans text-xs tracking-[0.1px] text-muted">
                {property.district}, {property.canton}
              </p>
              <p className="pt-1 font-mono text-[13px] text-signature">
                {formatLeaseDateRange(lease.startDate, lease.endDate)}
              </p>
            </div>
          </article>
        </div>

        <div className="animate-rise-late grid gap-4 lg:grid-cols-3">
          <section className="rounded-[21px] border border-line bg-white p-6 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-forest">Próximo pago</h2>
                {nextRent ? (
                  <p className="mt-3 font-sans text-base leading-[22px] text-muted">
                    {monthTitle(nextRent.month)} · vence {formatDueLong(nextRent.dueDate)} ·{" "}
                    {formatDollars(rentDollars)} · {rentStatusLabel(nextRent.status)}
                  </p>
                ) : (
                  <p className="mt-3 font-sans text-base leading-[22px] text-muted">
                    No hay rentas pendientes por ahora.
                  </p>
                )}
              </div>
              {canUseRent && nextRent ? (
                <Link
                  href={rentMonthPath(lease.id, nextRent.month)}
                  className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature"
                >
                  Ir a pagar
                </Link>
              ) : null}
            </div>

            {canUseRent ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Link
                  href="/fondos"
                  className="rounded-2xl border border-line bg-mist px-4 py-3 transition-colors hover:bg-[#eaf2ed]"
                >
                  <p className="font-sans text-sm font-semibold text-forest">Conseguir saldo</p>
                  <p className="mt-1 font-sans text-sm text-muted">
                    Compre dólares digitales con tarjeta para pagar la renta desde Fidu.
                  </p>
                </Link>
                <Link
                  href={`/alquiler/${lease.id}/renta`}
                  className="rounded-2xl border border-line bg-mist px-4 py-3 transition-colors hover:bg-[#eaf2ed]"
                >
                  <p className="font-sans text-sm font-semibold text-forest">Calendario de rentas</p>
                  <p className="mt-1 font-sans text-sm text-muted">
                    Vea cada mes, estados y comprobantes SINPE si pagó por fuera.
                  </p>
                </Link>
              </div>
            ) : null}
          </section>

          <section className="rounded-[21px] border border-line bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-forest">Reclamos</h2>
            <p className="mt-3 font-sans text-sm leading-6 text-muted">
              Durante el alquiler activo, la persona propietaria abre arreglos o multas. Usted los
              revisa y responde en Reclamos. Si hubo un problema grave al entregar las llaves, eso se
              reporta en la revisión de entrada.
            </p>
            {canUseRent ? (
              <Link
                href={`/alquiler/${lease.id}/reclamos`}
                className="mt-4 inline-flex font-sans text-sm font-semibold text-signature underline-offset-2 hover:underline"
              >
                Abrir reclamos del alquiler
              </Link>
            ) : null}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function PayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1.5 6.5h13" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11" cy="9.5" r="1.2" fill="currentColor" />
    </svg>
  );
}
