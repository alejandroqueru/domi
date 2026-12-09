"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { ShieldIcon } from "@/components/ui/stroke-icons";
import { claimPath, claimsPath } from "@/lib/claims/claim-paths";
import { claimStatusLabel, claimTypeLabel } from "@/lib/claims/claim-labels";
import { DEMO_CRC_PER_DOLLAR, dollarsToColones } from "@/lib/demo/properties";
import { escrowRemainingRatio } from "@/lib/leases/escrow-liquidation";
import { leaseStatusLabel } from "@/lib/leases/lease-labels";
import { shortenReference } from "@/lib/leases/tenant-ledger";
import type { LeaseView, TenantHomeClaim, TenantLedgerEntry } from "@/lib/leases/types";
import { formatColones, formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type DepositEscrowScreenProps = {
  lease: LeaseView;
  remainingDollars: number;
  initialDollars: number;
  liquidation: TenantLedgerEntry[];
  pendingAgreement: TenantHomeClaim[];
};

function formatUsdc(amountDollars: number): string {
  return `${formatDollars(amountDollars)} USDC`;
}

function formatSignedUsdc(amountDollars: number): string {
  const absolute = Math.abs(amountDollars);
  const sign = amountDollars < 0 ? "-" : "+";

  return `${sign}${formatUsdc(absolute)}`;
}

function parseColonesAmount(value: string): number {
  const parsed = Number(value.replace(/[^\d.]/g, ""));

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }

  return Math.round((parsed / DEMO_CRC_PER_DOLLAR) * 100) / 100;
}

export function DepositEscrowScreen({
  lease,
  remainingDollars,
  initialDollars,
  liquidation,
  pendingAgreement,
}: DepositEscrowScreenProps) {
  const { property } = lease;
  const isHost = lease.role === "host";
  const currencyLabel = lease.currency === "USDC" ? "USDC" : "XLM";
  const ratio = escrowRemainingRatio(remainingDollars, initialDollars);
  const remainingPercent = Math.round(ratio * 100);
  const acceptedDeductions = liquidation.filter((row) => row.isDeduction);
  const acceptedTotal = acceptedDeductions.reduce(
    (sum, row) => sum + Math.abs(row.amountDollars),
    0,
  );
  const [service, setService] = useState("");
  const [destination, setDestination] = useState("");
  const [colones, setColones] = useState("");
  const usdcFromColones = useMemo(() => parseColonesAmount(colones), [colones]);
  const proposeHref = `${claimsPath(lease.id)}?nuevo=arreglo`;

  return (
    <AppShell active="escrow">
      <div className="flex max-w-[1200px] flex-col gap-6">
        <header className="animate-rise flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-sans text-xs font-semibold tracking-[0.25px] text-signature">
              Ley General de Arrendamientos (Ley 7527 · Art. 59 y 92)
            </p>
            <h1 className="mt-1 font-display text-[28px] font-semibold leading-[34px] tracking-[-0.25px] text-forest">
              Depósito con Domi
            </h1>
            <p className="mt-1 font-sans text-sm text-muted">
              {property.name} · descuentos y liquidación
            </p>
          </div>
          <span className="rounded-full border border-line bg-white px-4 py-1.5 font-mono text-[13px] text-forest dark:bg-[#152820]">
            Contrato #{shortenReference(lease.id)}
          </span>
        </header>

        <div className="animate-rise-delayed grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <section className="flex flex-col gap-4 rounded-[28px] bg-[#0a3324] p-6 text-white">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-sans text-sm text-[#d2e6dc]">
                  {property.name} · Depósito restante
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#88d498] px-3 py-1 font-sans text-[11px] font-semibold tracking-[0.3px] text-[#0a3324]">
                  <ShieldIcon className="size-3.5" />
                  Protegido
                </span>
              </div>

              <div>
                <p className="font-display text-[44px] font-bold leading-[50px] tracking-[-0.75px]">
                  {formatUsdc(remainingDollars)}
                </p>
                <p className="mt-1 font-mono text-[13px] text-[#d2e6dc]">
                  {formatColones(dollarsToColones(remainingDollars))} · Depósito inicial:{" "}
                  {formatUsdc(initialDollars)}
                </p>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#88d498]"
                  style={{ width: `${remainingPercent}%` }}
                  aria-hidden
                />
              </div>
              <p className="font-sans text-xs text-[#d2e6dc]">
                Queda el {remainingPercent}% del depósito. Estado del alquiler:{" "}
                {leaseStatusLabel(lease.status)}.
              </p>
            </section>

            <section className="flex flex-col gap-2">
              <h2 className="font-display text-lg font-semibold text-forest">
                Liquidación del depósito
              </h2>
              <div className="overflow-x-auto rounded-[20px] border border-line bg-white dark:bg-[#152820]">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead className="bg-[#ebf2ee] dark:bg-[rgb(136_212_152/0.08)]">
                    <tr className="border-b border-line">
                      <th className="px-4 py-3.5 font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                        Concepto
                      </th>
                      <th className="px-4 py-3.5 font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                        Referencia
                      </th>
                      <th className="px-4 py-3.5 text-right font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                        Monto ({currencyLabel})
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {liquidation.length > 0 ? (
                      liquidation.map((row) => (
                        <tr key={row.id} className="border-t border-line">
                          <td className="px-4 py-3.5 font-sans text-sm text-forest">{row.concept}</td>
                          <td className="px-4 py-3.5 font-mono text-[11px] text-muted">
                            {row.reference}
                          </td>
                          <td
                            className={[
                              "px-4 py-3.5 text-right font-mono text-[13px]",
                              row.isDeduction
                                ? "text-[#ba1a1a] dark:text-[#f07178]"
                                : "text-forest",
                            ].join(" ")}
                          >
                            {formatSignedUsdc(row.amountDollars)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-4 py-6 font-sans text-sm text-muted">
                          Todavía no hay movimientos del depósito.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {isHost && pendingAgreement.length > 0 ? (
              <section className="rounded-[20px] border border-line bg-white p-5 dark:bg-[#152820]">
                <h2 className="font-display text-lg font-semibold text-forest">
                  Acuerdos pendientes
                </h2>
                <p className="mt-1 font-sans text-sm text-muted">
                  Estos movimientos esperan la aceptación de ambas partes o la mediación de Fidu.
                </p>
                <ul className="mt-3 divide-y divide-line">
                  {pendingAgreement.map((claim) => (
                    <li key={claim.id}>
                      <Link
                        href={claimPath(claim.id)}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:bg-mist/60"
                      >
                        <div>
                          <p className="font-sans text-sm font-semibold text-forest">
                            Pendiente de acuerdo · {claimTypeLabel(claim.type)}
                          </p>
                          <p className="mt-0.5 font-sans text-xs text-muted">
                            {claimStatusLabel(claim.status)}
                          </p>
                        </div>
                        <p className="font-mono text-sm text-forest">
                          {formatUsdc(minorUnitsToDollars(claim.amount))}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          {isHost ? (
            <aside className="flex flex-col gap-4 rounded-[28px] border border-line bg-white p-6 dark:bg-[#152820]">
              <div>
                <h2 className="font-display text-lg font-semibold text-forest">
                  Proponer descuento del depósito
                </h2>
                <p className="mt-1 font-sans text-xs leading-4 tracking-[0.1px] text-muted">
                  El desgaste normal no se descuenta. Ambas partes deben aceptar este movimiento;
                  Domi lo registra y lo aplica en el cierre del alquiler.
                </p>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                  Servicio y proveedor
                </span>
                <input
                  value={service}
                  onChange={(event) => setService(event.target.value)}
                  placeholder="Servicio y proveedor"
                  className="input h-11 rounded-xl border-line bg-mist font-sans text-sm text-forest"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                  Billetera o SINPE del proveedor
                </span>
                <input
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="Cuenta o referencia"
                  className="input h-11 rounded-xl border-line bg-mist font-mono text-sm text-forest"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                    Colones (₡)
                  </span>
                  <input
                    value={colones}
                    onChange={(event) => setColones(event.target.value)}
                    inputMode="decimal"
                    placeholder="35000"
                    className="input h-11 rounded-xl border-line bg-mist font-mono text-sm text-forest"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-sans text-xs font-semibold tracking-[0.25px] text-forest">
                    {currencyLabel}
                  </span>
                  <input
                    readOnly
                    value={usdcFromColones > 0 ? formatDollars(usdcFromColones) : "—"}
                    className="input h-11 rounded-xl border-line bg-[#e2ebe6] font-mono text-sm text-muted dark:bg-[rgb(136_212_152/0.12)]"
                  />
                </label>
              </div>

              <Link
                href={proposeHref}
                className="btn h-12 min-h-0 w-full cursor-pointer rounded-full border-none bg-[#0a3324] font-sans text-sm font-semibold text-white hover:bg-[#124734]"
              >
                Proponer descuento
                {usdcFromColones > 0 ? ` · ${formatUsdc(usdcFromColones)}` : ""}
              </Link>

              <p className="font-sans text-xs leading-5 text-muted">
                Al proponerlo se abre un reclamo de arreglo con evidencia. Inquilino y anfitrión
                deben estar de acuerdo, o Fidu media con pruebas.
              </p>
            </aside>
          ) : (
            <aside className="flex flex-col gap-4 rounded-[28px] border border-line bg-white p-6 dark:bg-[#152820]">
              <div>
                <h2 className="font-display text-lg font-semibold text-forest">
                  Propuestas de descuento
                </h2>
                <p className="mt-1 font-sans text-xs leading-4 tracking-[0.1px] text-muted">
                  El desgaste normal no se descuenta del depósito. Solo aparecen aquí propuestas con
                  evidencia que ambas partes deben revisar.
                </p>
              </div>

              {pendingAgreement.length > 0 ? (
                <ul className="divide-y divide-line rounded-2xl border border-line">
                  {pendingAgreement.map((claim) => (
                    <li key={claim.id}>
                      <Link
                        href={claimPath(claim.id)}
                        className="flex flex-col gap-1 px-3.5 py-3 transition-colors hover:bg-mist/60"
                      >
                        <p className="font-sans text-sm font-semibold text-forest">
                          Pendiente · {claimTypeLabel(claim.type)}
                        </p>
                        <p className="font-sans text-xs text-muted">
                          {claimStatusLabel(claim.status)}
                        </p>
                        <p className="font-mono text-sm text-forest">
                          {formatUsdc(minorUnitsToDollars(claim.amount))}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-2xl border border-dashed border-line bg-mist px-3.5 py-4 font-sans text-sm text-muted">
                  No hay propuestas de descuento pendientes.
                </p>
              )}

              {acceptedDeductions.length > 0 ? (
                <div className="rounded-2xl border border-line bg-mist px-3.5 py-3">
                  <p className="font-sans text-xs font-semibold tracking-[0.25px] text-muted">
                    Ya acordados
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-forest">
                    {formatUsdc(acceptedTotal)}
                  </p>
                  <p className="mt-1 font-sans text-xs text-muted">
                    {acceptedDeductions.length} descuento
                    {acceptedDeductions.length === 1 ? "" : "s"} en la liquidación
                  </p>
                </div>
              ) : null}

              <Link
                href={claimsPath(lease.id)}
                className="mt-auto font-sans text-sm font-semibold text-signature underline-offset-2 hover:underline"
              >
                Ver reclamos
              </Link>
            </aside>
          )}
        </div>
      </div>
    </AppShell>
  );
}
