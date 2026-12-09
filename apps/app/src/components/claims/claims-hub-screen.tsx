"use client";

import Link from "next/link";
import { useState } from "react";
import { ClaimsShell } from "@/components/claims/claims-shell";
import { claimPath } from "@/lib/claims/claim-paths";

import { claimStatusLabel, claimTypeLabel } from "@/lib/claims/claim-labels";
import type { ClaimLease, ClaimView } from "@/lib/claims/claim-types";
import type { InventoryItemView } from "@/lib/entry/entry-types";
import { formatDollars } from "@/lib/money/format";
import { dollarsToMinorUnits, minorUnitsToDollars } from "@/lib/money/units";
import { monthTitle } from "@/lib/rent/rent-format";
import type { RentMonthSummary } from "@/lib/rent/rent-types";

type ClaimsHubScreenProps = {
  lease: ClaimLease;
  inventory: InventoryItemView[];
  lateMonths: RentMonthSummary[];
  claims: ClaimView[];
  busy: boolean;
  error: string | null;
  initialMode?: "list" | "repair" | "late" | "report";
  onOpenRepair: (input: {
    description: string;
    amount: number;
    itemId: string;
    files: File[];
    invoice: File;
  }) => Promise<void>;
  onOpenLateFee: (month: string) => Promise<void>;
  onOpenReport: (input: { description: string; files: File[] }) => Promise<void>;
};

export function ClaimsHubScreen({
  lease,
  inventory,
  lateMonths,
  claims,
  busy,
  error,
  initialMode = "list",
  onOpenRepair,
  onOpenLateFee,
  onOpenReport,
}: ClaimsHubScreenProps) {
  const [mode, setMode] = useState<"list" | "repair" | "late" | "report">(initialMode);
  const [files, setFiles] = useState<File[]>([]);
  const [invoice, setInvoice] = useState<File | null>(null);
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const roleLabel = lease.role === "host" ? "Persona propietaria" : "Persona inquilina";

  return (
    <ClaimsShell roleLabel={roleLabel} propertyName={lease.property.name}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">RECLAMOS</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            Reclamos del alquiler
          </h1>
          <p className="font-sans text-base text-muted">
            Ambas partes pueden reportar un problema. El arreglo con cobro y la multa los abre la
            persona propietaria.
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        {mode === "list" ? (
          <div className="animate-rise-delayed flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("report")}
              className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
            >
              Reportar problema
            </button>
            {lease.role === "host" ? (
              <>
                <button
                  type="button"
                  onClick={() => setMode("repair")}
                  className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
                >
                  Abrir arreglo
                </button>
                <button
                  type="button"
                  onClick={() => setMode("late")}
                  className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
                >
                  Cobrar multa por atraso
                </button>
              </>
            ) : null}
          </div>
        ) : null}

        {mode === "report" ? (
          <form
            className="animate-rise-delayed flex max-w-2xl flex-col gap-3 rounded-[20px] border border-line bg-white p-6"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const description = String(form.get("description") ?? "").trim();

              if (files.length === 0) {
                return;
              }

              void onOpenReport({ description, files });
            }}
          >
            <h2 className="font-display text-2xl font-semibold text-forest">Reportar problema</h2>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">Qué ocurrió</span>
              <textarea
                name="description"
                required
                minLength={10}
                rows={4}
                className="textarea rounded-xl border-line bg-mist font-sans text-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">Fotos (1 a 5)</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => setFiles(Array.from(event.target.files ?? []).slice(0, 5))}
                className="font-sans text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={busy || files.length === 0}
              className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white disabled:opacity-70"
            >
              {busy ? "Enviando…" : "Enviar reporte"}
            </button>
            <button
              type="button"
              onClick={() => setMode("list")}
              className="font-sans text-sm font-semibold text-signature"
            >
              Volver
            </button>
          </form>
        ) : null}

        {mode === "repair" ? (
          <form
            className="animate-rise-delayed flex max-w-2xl flex-col gap-3 rounded-[20px] border border-line bg-white p-6"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const description = String(form.get("description") ?? "").trim();
              const dollars = Number(form.get("amount"));
              const itemId = String(form.get("itemId") ?? "");

              if (!invoice || files.length === 0 || !Number.isFinite(dollars)) {
                return;
              }

              void onOpenRepair({
                description,
                amount: dollarsToMinorUnits(dollars),
                itemId,
                files,
                invoice,
              });
            }}
          >
            <h2 className="font-display text-2xl font-semibold text-forest">Nuevo arreglo</h2>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">Descripción</span>
              <textarea
                name="description"
                required
                minLength={10}
                rows={4}
                className="textarea rounded-xl border-line bg-mist font-sans text-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">Monto (dólares)</span>
              <input
                name="amount"
                type="number"
                min={1}
                required
                className="input h-11 rounded-xl border-line bg-mist font-sans text-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">Espacio del inventario</span>
              <select name="itemId" required className="select h-11 rounded-xl border-line bg-mist font-sans text-sm">
                <option value="">Seleccione un espacio</option>
                {inventory.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.space}
                    {item.note ? ` · ${item.note}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">Fotos (1 a 5)</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => setFiles(Array.from(event.target.files ?? []).slice(0, 5))}
                className="font-sans text-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-sm font-semibold text-forest">Factura o cotización</span>
              <input
                type="file"
                accept="image/*,application/pdf,.xml"
                required
                onChange={(event) => setInvoice(event.target.files?.[0] ?? null)}
                className="font-sans text-sm"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={busy || files.length === 0 || !invoice}
                className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
              >
                {busy ? "Enviando…" : "Abrir reclamo"}
              </button>
              <button
                type="button"
                onClick={() => setMode("list")}
                className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : null}

        {mode === "late" ? (
          <section className="animate-rise-delayed flex max-w-2xl flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-2xl font-semibold text-forest">Multa por atraso</h2>
            {lateMonths.length === 0 ? (
              <p className="font-sans text-sm text-muted">
                No hay meses con atraso disponibles para cobrar multa.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {lateMonths.map((month) => (
                  <li
                    key={month.month}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mist px-3.5 py-3"
                  >
                    <div>
                      <p className="font-sans text-sm font-semibold text-forest">
                        {monthTitle(month.month)} {month.month.slice(0, 4)}
                      </p>
                      <p className="font-sans text-xs text-muted">
                        Multa {formatDollars(minorUnitsToDollars(month.lateFee ?? 0))}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onOpenLateFee(month.month)}
                      className="btn h-10 min-h-0 rounded-full border-none bg-forest px-4 font-sans text-xs font-semibold text-white"
                    >
                      Cobrar
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => setMode("list")}
              className="font-sans text-sm font-semibold text-signature"
            >
              Volver
            </button>
          </section>
        ) : null}

        <section className="animate-rise-late flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
          <h2 className="font-display text-[25px] font-semibold text-forest">Reclamos recientes</h2>
          {claims.length === 0 ? (
            <p className="font-sans text-sm text-muted">Todavía no hay reclamos en este alquiler.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {claims.map((claim) => (
                <li key={claim.id}>
                  <Link
                    href={claimPath(claim.id)}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3 hover:bg-mist"
                  >
                    <div>
                      <p className="font-sans text-sm font-semibold text-forest">
                        {claimTypeLabel(claim.type)}
                      </p>
                      <p className="font-sans text-xs text-muted">
                        {formatDollars(minorUnitsToDollars(claim.amount))} ·{" "}
                        {claimStatusLabel(claim.status)}
                      </p>
                    </div>
                    <span className="font-sans text-sm font-semibold text-signature">Ver →</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {error ? (
          <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </ClaimsShell>
  );
}
