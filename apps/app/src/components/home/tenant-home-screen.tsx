"use client";

import { canPayRent, type LeaseStatus } from "@domi/domain";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FundsDrawer } from "@/components/funds/funds-drawer";
import { StatusBadge } from "@/components/rent/status-badge";
import { AppShell } from "@/components/shell/app-shell";
import { claimPath, claimsPath } from "@/lib/claims/claim-paths";
import { claimStatusLabel, claimTypeLabel } from "@/lib/claims/claim-labels";
import { dollarsToColones } from "@/lib/demo/properties";
import { leaseStatusLabel } from "@/lib/leases/lease-labels";
import { shortenReference } from "@/lib/leases/tenant-ledger";
import type { TenantHomeView, TenantLedgerEntry } from "@/lib/leases/types";
import { formatColones, formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";
import {
  formatDueShort,
  formatLeaseDateRange,
  monthTitle,
  rentMonthPath,
  rentPath,
} from "@/lib/rent/rent-format";
import { rentStatusLabel } from "@/lib/rent/rent-labels";
import { loadWalletBalance } from "@/lib/wallets/balance";

type TenantHomeScreenProps = {
  home: TenantHomeView | null;
  walletAddress: string | null;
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

function formatUsdc(amountDollars: number): string {
  return `${formatDollars(amountDollars)} USDC`;
}

function formatLedgerAmount(entry: TenantLedgerEntry): string {
  const absolute = Math.abs(entry.amountDollars);
  const sign = entry.amountDollars < 0 ? "-" : "+";

  return `${sign}${formatUsdc(absolute)} (${formatColones(dollarsToColones(absolute))})`;
}

export function TenantHomeScreen({ home, walletAddress }: TenantHomeScreenProps) {
  const [fundsOpen, setFundsOpen] = useState(false);
  const [availableBalance, setAvailableBalance] = useState<number | null>(null);
  const [balanceTick, setBalanceTick] = useState(0);

  useEffect(() => {
    if (!home || !walletAddress) {
      setAvailableBalance(null);
      return;
    }

    const currency = home.lease.currency;
    const address = walletAddress;
    let cancelled = false;

    async function loadBalance() {
      try {
        const balance = await loadWalletBalance(address, currency);

        if (!cancelled) {
          setAvailableBalance(balance);
        }
      } catch {
        if (!cancelled) {
          setAvailableBalance(0);
        }
      }
    }

    void loadBalance();

    return () => {
      cancelled = true;
    };
  }, [home, walletAddress, balanceTick]);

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

  const { lease, nextRent, rentPreview, ledger, pendingClaims } = home;
  const { property } = lease;
  const formalized = isFormalized(lease);
  const awaitingSignature = awaitsTenantSignature(lease);
  const canUseRent = rentActionsAvailable(lease.status);
  const rentDollars = minorUnitsToDollars(nextRent?.amount ?? lease.rentAmount);
  const depositDollars = minorUnitsToDollars(lease.depositAmount);
  const balanceDollars = availableBalance === null ? null : minorUnitsToDollars(availableBalance);
  const imageUrl = coverUrl(property.photos);
  const nextMonth = nextRent ? monthTitle(nextRent.month) : null;
  const payRentLabel = nextMonth
    ? `Pagar renta de ${nextMonth} (${formatDollars(rentDollars)})`
    : `Renta mensual (${formatDollars(rentDollars)})`;
  const showFormalization =
    lease.status === "invitado" || (lease.status === "aceptado" && !lease.chainAgreedAt);
  const previewMonths = rentPreview.length > 0 ? rentPreview : nextRent ? [nextRent] : [];
  const currencyLabel = lease.currency === "USDC" ? "USDC" : "XLM";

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
              <p className="font-sans text-sm text-sage">Saldo disponible · {currencyLabel}</p>
              {walletAddress ? (
                <span className="rounded-full border border-white/15 bg-[#124734] px-3 py-1 font-mono text-[11px] text-white">
                  {shortenReference(walletAddress)}
                </span>
              ) : null}
            </div>

            <div>
              <p className="font-display text-[44px] font-bold leading-[50px] tracking-[-0.75px]">
                {balanceDollars === null ? "…" : formatUsdc(balanceDollars)}
              </p>
              {balanceDollars !== null ? (
                <p className="mt-1 font-mono text-[13px] text-sage">
                  ≈ {formatColones(dollarsToColones(balanceDollars))}
                </p>
              ) : (
                <p className="mt-1 font-mono text-[13px] text-sage">Cargando saldo…</p>
              )}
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
                    <Link
                      href={`/alquiler/${lease.id}/renta`}
                      className="btn h-auto min-h-0 rounded-full border-none bg-[#88d498] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-forest hover:bg-lime"
                    >
                      Enviar renta
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setFundsOpen(true)}
                    className="btn h-auto min-h-0 cursor-pointer rounded-full border border-white/20 bg-[#124734] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-white hover:bg-[#0f3d2c]"
                  >
                    Conseguir saldo
                  </button>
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
              ) : (
                <button
                  type="button"
                  onClick={() => setFundsOpen(true)}
                  className="btn h-auto min-h-0 cursor-pointer rounded-full border border-white/20 bg-[#124734] px-6 py-3 font-sans text-sm font-semibold tracking-[0.1px] text-white hover:bg-[#0f3d2c]"
                >
                  Conseguir saldo
                </button>
              )}
            </div>
          </section>

          <article className="flex flex-col gap-3 rounded-[24px] border border-line bg-mist p-4">
            <div className="relative h-28 overflow-hidden rounded-xl bg-[#e2ebe6]">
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
                <h2 className="font-display text-base font-semibold text-forest">{property.name}</h2>
                <span className="rounded-full bg-[#d2f4e5] px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-[0.3px] text-[#0e6b4e] dark:text-[#b8f25b]">
                  {leaseStatusLabel(lease.status, { awaitingTenantSignature: awaitingSignature })}
                </span>
              </div>
              <p className="font-sans text-xs tracking-[0.1px] text-muted">
                {property.district}, {property.canton}
              </p>
              <p className="font-sans text-xs text-muted">
                {formatLeaseDateRange(lease.startDate, lease.endDate)}
              </p>
              <p className="pt-1 font-mono text-[12px] text-signature">
                Depósito: {formatUsdc(depositDollars)} ({formatColones(dollarsToColones(depositDollars))})
              </p>
            </div>
          </article>
        </div>

        <section className="animate-rise-late rounded-[18px] border border-line bg-white px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-forest">Próximas rentas</h2>
            {canUseRent ? (
              <Link
                href={rentPath(lease.id)}
                className="font-sans text-xs font-semibold text-signature underline-offset-2 hover:underline"
              >
                Ver calendario
              </Link>
            ) : null}
          </div>

          {previewMonths.length > 0 ? (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {previewMonths.map((month) => {
                const isNext = nextRent?.month === month.month;
                const label = rentStatusLabel(month.status);
                const href = canUseRent ? rentMonthPath(lease.id, month.month) : undefined;
                const content = (
                  <>
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="font-sans text-xs font-semibold text-forest">
                        {monthTitle(month.month)}
                      </p>
                      {isNext ? <StatusBadge badge={label} /> : null}
                    </div>
                    <p className="mt-1.5 font-display text-base font-semibold text-forest">
                      {formatDollars(minorUnitsToDollars(month.amount))}
                    </p>
                    <p className="mt-0.5 font-sans text-[11px] text-muted">
                      Vence {formatDueShort(month.dueDate)}
                    </p>
                  </>
                );

                if (!href) {
                  return (
                    <div key={month.month} className="rounded-xl border border-line bg-mist px-2.5 py-2">
                      {content}
                    </div>
                  );
                }

                return (
                  <Link
                    key={month.month}
                    href={href}
                    className="rounded-xl border border-line bg-mist px-2.5 py-2 transition-colors hover:border-signature/40 hover:bg-[#eaf2ed]"
                  >
                    {content}
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="mt-3 font-sans text-sm text-muted">Todavía no hay cuotas para mostrar.</p>
          )}
        </section>

        {canUseRent ? (
          <section className="rounded-[18px] border border-line bg-white px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-forest">
                {pendingClaims.length > 0 ? "Reclamos pendientes" : "Reclamos"}
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`${claimsPath(lease.id)}?nuevo=reporte`}
                  className="font-sans text-xs font-semibold text-muted underline-offset-2 hover:text-signature hover:underline"
                >
                  Reportar un problema
                </Link>
                {pendingClaims.length > 0 ? (
                  <Link
                    href={claimsPath(lease.id)}
                    className="font-sans text-xs font-semibold text-signature underline-offset-2 hover:underline"
                  >
                    Ver todos
                  </Link>
                ) : null}
              </div>
            </div>
            {pendingClaims.length > 0 ? (
              <ul className="mt-2 divide-y divide-line">
                {pendingClaims.map((claim) => (
                  <li key={claim.id}>
                    <Link
                      href={claimPath(claim.id)}
                      className="flex flex-wrap items-center justify-between gap-3 py-2.5 transition-colors hover:bg-mist/60"
                    >
                      <div>
                        <p className="font-sans text-sm font-semibold text-forest">
                          {claimTypeLabel(claim.type)}
                        </p>
                        <p className="mt-0.5 font-sans text-xs text-muted">
                          {claimStatusLabel(claim.status)}
                        </p>
                      </div>
                      {claim.amount > 0 ? (
                        <p className="font-display text-sm font-semibold text-forest">
                          {formatUsdc(minorUnitsToDollars(claim.amount))}
                        </p>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 font-sans text-sm text-muted">
                Si algo no está bien en la vivienda, puede reportarlo con evidencia.
              </p>
            )}
          </section>
        ) : null}

        <section className="animate-rise-late flex flex-col gap-2">
          <h2 className="font-display text-lg font-semibold text-forest">
            Historial de renta y depósito
          </h2>
          <div className="overflow-x-auto rounded-[20px] border border-line bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead className="bg-[#ebf2ee] dark:bg-[rgb(136_212_152/0.08)]">
                <tr className="border-b border-line">
                  <th className="px-4 py-3.5 font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Fecha
                  </th>
                  <th className="px-4 py-3.5 font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Concepto
                  </th>
                  <th className="px-4 py-3.5 font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Referencia
                  </th>
                  <th className="px-4 py-3.5 text-right font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Monto ({currencyLabel} / ₡)
                  </th>
                </tr>
              </thead>
              <tbody>
                {ledger.length > 0 ? (
                  ledger.map((entry) => (
                    <tr key={entry.id} className="border-t border-line">
                      <td className="px-4 py-3.5 font-sans text-sm text-forest">{entry.dateLabel}</td>
                      <td className="px-4 py-3.5 font-sans text-sm text-forest">{entry.concept}</td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-muted">{entry.reference}</td>
                      <td
                        className={[
                          "px-4 py-3.5 text-right font-mono text-[13px]",
                          entry.isDeduction ? "text-[#ba1a1a] dark:text-[#f07178]" : "text-forest",
                        ].join(" ")}
                      >
                        {formatLedgerAmount(entry)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 font-sans text-sm text-muted">
                      Aún no hay movimientos para mostrar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <FundsDrawer
        open={fundsOpen}
        leaseId={lease.id}
        currency={lease.currency}
        initialDollars={rentDollars}
        onClose={() => setFundsOpen(false)}
        onFundsCredited={() => setBalanceTick((tick) => tick + 1)}
      />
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
