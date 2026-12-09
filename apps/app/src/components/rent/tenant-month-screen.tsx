"use client";

import Link from "next/link";
import { useState } from "react";
import { RentShell } from "@/components/rent/rent-shell";
import { StatusBadge } from "@/components/rent/status-badge";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";
import {
  formatDueLong,
  monthHeading,
  monthTitle,
  rentPath,
} from "@/lib/rent/rent-format";
import { rentStatusLabel } from "@/lib/rent/rent-labels";
import type { RentLease, RentMonthDetail } from "@/lib/rent/rent-types";

type TenantMonthScreenProps = {
  lease: RentLease;
  month: RentMonthDetail;
  availableBalance: number | null;
  busy: boolean;
  error: string | null;
  onPay: () => Promise<void>;
  onSubmitReceipt: (input: { file: File; paidAt: string }) => Promise<void>;
  onRequestDecision: () => Promise<void>;
};

export function TenantMonthScreen({
  lease,
  month,
  availableBalance,
  busy,
  error,
  onPay,
  onSubmitReceipt,
  onRequestDecision,
}: TenantMonthScreenProps) {
  const [file, setFile] = useState<File | null>(null);
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const label = rentStatusLabel(month.status);
  const canPay = month.status === "pendiente" || month.status === "vencida";
  const inReview = month.status === "pendiente_confirmacion";
  const paid = month.status === "pagada_a_tiempo" || month.status === "pagada_con_atraso";
  const balanceEnough =
    availableBalance !== null && availableBalance >= month.amount;

  return (
    <RentShell roleLabel="Persona inquilina" propertyName={lease.property.name}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <Link
          href={rentPath(lease.id)}
          className="animate-rise w-fit font-sans text-sm font-semibold text-signature"
        >
          ← Calendario de pagos
        </Link>

        <header className="animate-rise flex flex-col gap-2">
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            {monthHeading(month.month)}
          </h1>
          <p className="font-sans text-base text-muted">
            {paid
              ? "Esta cuota ya quedó registrada."
              : inReview
                ? "Su comprobante está en revisión."
                : "Elija cómo registrar el pago de este mes."}
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-6 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[20px] border border-line bg-white dark:bg-[#152820]">
            <div className="bg-[#0a3324] p-6 text-white">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[11px] font-medium text-[#c6e3d3]">
                  {monthTitle(month.month).toUpperCase()} {month.month.slice(0, 4)}
                </p>
                <StatusBadge badge={label} />
              </div>
              <p className="mt-3 font-display text-[48px] font-semibold leading-none tracking-[-1.4px] text-white">
                {formatDollars(minorUnitsToDollars(month.amount))}
              </p>
              <p className="mt-2 font-mono text-[13px] text-[#c6e3d3]">dólares digitales</p>
              <div className="mt-4 border-t border-white/15 pt-4 font-sans text-sm text-[#c6e3d3]">
                Vence el {formatDueLong(month.dueDate)}
              </div>
            </div>

            <div className="flex flex-col gap-3.5 border-t border-line bg-white p-6 dark:bg-[#152820]">
              {canPay ? (
                <>
                  <h2 className="font-display text-[23px] font-semibold text-forest">
                    Pague con su saldo de Fidu
                  </h2>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-mist px-3.5 py-3">
                    <p className="font-sans text-sm text-muted">Saldo disponible</p>
                    <p className="font-display text-xl font-semibold text-forest">
                      {availableBalance === null
                        ? "…"
                        : formatDollars(minorUnitsToDollars(availableBalance))}
                    </p>
                  </div>
                  <p className="font-sans text-sm text-muted">
                    Revise el monto antes de autorizar el pago en dólares digitales.
                  </p>
                  <button
                    type="button"
                    disabled={busy || !balanceEnough}
                    onClick={onPay}
                    className="btn h-12 min-h-0 cursor-pointer rounded-full border-none bg-[#0a3324] font-sans text-sm font-semibold text-white hover:bg-[#124734] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {busy ? "Firmando…" : "Pagar alquiler →"}
                  </button>
                  {availableBalance !== null && !balanceEnough ? (
                    <div className="flex flex-col gap-2 rounded-xl bg-[#ffebd6] px-3.5 py-3 text-[#7d421d] dark:bg-[rgb(242_193_78/0.18)] dark:text-[#f2c14e]">
                      <p className="font-sans text-sm">
                        No tiene saldo suficiente. Compre dólares digitales con tarjeta y vuelva a
                        esta cuota.
                      </p>
                      <Link
                        href="/mi-hogar"
                        className="font-sans text-sm font-semibold text-signature underline-offset-2 hover:underline"
                      >
                        Conseguir saldo para pagar
                      </Link>
                    </div>
                  ) : null}
                </>
              ) : null}

              {inReview ? (
                <div className="flex flex-col gap-3">
                  <p className="rounded-xl bg-[#ffebd6] px-3.5 py-3 font-sans text-sm text-[#7d421d] dark:bg-[rgb(242_193_78/0.18)] dark:text-[#f2c14e]">
                    {month.decisionRequested
                      ? "Ya pidió que Fidu revise este comprobante. Espere la decisión."
                      : "El mes sigue en revisión hasta que la persona propietaria confirme la recepción del comprobante."}
                  </p>
                  {!month.decisionRequested ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onRequestDecision()}
                      className="btn h-11 min-h-0 cursor-pointer rounded-full border border-line bg-white font-sans text-sm font-semibold text-forest dark:bg-[#152820]"
                    >
                      Pedir decisión de Fidu
                    </button>
                  ) : null}
                </div>
              ) : null}

              {paid ? (
                <p className="rounded-xl bg-[#e6f1e8] px-3.5 py-3 font-sans text-sm text-[#0e6b4e] dark:bg-[rgb(136_212_152/0.18)] dark:text-[#b8f25b]">
                  Pago confirmado
                  {month.paidAt
                    ? ` · ${new Intl.DateTimeFormat("es-CR", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        timeZone: "America/Costa_Rica",
                      }).format(new Date(month.paidAt))}`
                    : ""}
                </p>
              ) : null}
            </div>
          </section>

          {canPay ? (
            <aside className="flex w-full flex-col gap-3.5 lg:w-[390px] lg:shrink-0">
              <section className="flex flex-col gap-3.5 rounded-[20px] border border-line bg-white p-5 dark:bg-[#152820]">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-mist text-signature">
                    ⇄
                  </span>
                  <h2 className="font-sans text-base font-semibold text-forest">
                    Ya pagué por SINPE
                  </h2>
                </div>
                <p className="font-sans text-sm text-muted">
                  Si ya hizo la transferencia, adjunte el comprobante para que la persona
                  propietaria lo revise.
                </p>
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-line bg-mist px-4 py-8 text-center transition-colors hover:border-signature/40">
                  <span className="font-sans text-sm font-semibold text-forest">
                    {file ? file.name : "Adjuntar comprobante"}
                  </span>
                  <span className="font-sans text-xs text-muted">PDF, JPG o PNG</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf,.xml"
                    className="hidden"
                    onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                  />
                </label>
                <button
                  type="button"
                  disabled={busy || !file}
                  onClick={() => {
                    if (!file) {
                      return;
                    }

                    void onSubmitReceipt({
                      file,
                      paidAt: new Date().toISOString(),
                    });
                  }}
                  className="btn h-12 min-h-0 cursor-pointer rounded-full border border-line bg-mist font-sans text-sm font-semibold text-forest hover:bg-[#eaf2ed] disabled:cursor-not-allowed disabled:opacity-55 dark:hover:bg-[rgb(136_212_152/0.12)]"
                >
                  {busy ? "Enviando…" : "Enviar comprobante"}
                </button>
                <p className="font-sans text-xs text-muted">
                  La cuota quedará en revisión hasta confirmar la recepción.
                </p>
              </section>

              <section className="rounded-2xl border border-line bg-mist p-4">
                <p className="font-sans text-sm font-semibold text-forest">Un solo pago por mes</p>
                <p className="mt-1 font-sans text-sm text-muted">
                  Si ya pagó por SINPE, envíe el comprobante en lugar de pagar de nuevo.
                </p>
              </section>
            </aside>
          ) : null}
        </div>

        {error ? (
          <p
            className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e] dark:bg-[rgb(240_113_120/0.18)] dark:text-[#f07178]"
            role="alert"
          >
            {error}
          </p>
        ) : null}
      </div>
    </RentShell>
  );
}
