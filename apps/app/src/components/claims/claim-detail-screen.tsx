"use client";

import Link from "next/link";
import { useState } from "react";
import { ClaimsShell } from "@/components/claims/claims-shell";
import { availableClaimActions } from "@/lib/claims/claim-available-actions";
import { claimsPath } from "@/lib/claims/claim-paths";

import { claimStatusLabel, claimTypeLabel } from "@/lib/claims/claim-labels";
import type { ClaimLease, ClaimView } from "@/lib/claims/claim-types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type ClaimDetailScreenProps = {
  lease: ClaimLease;
  claim: ClaimView;
  busy: boolean;
  error: string | null;
  onDispute: () => Promise<void>;
  onAcceptDelivery: () => Promise<void>;
  onDiscount: () => Promise<void>;
  onPay: (file: File) => Promise<void>;
  onConfirmPayment: () => Promise<void>;
};

export function ClaimDetailScreen({
  lease,
  claim,
  busy,
  error,
  onDispute,
  onAcceptDelivery,
  onDiscount,
  onPay,
  onConfirmPayment,
}: ClaimDetailScreenProps) {
  const [receipt, setReceipt] = useState<File | null>(null);
  const actions = availableClaimActions({
    role: lease.role,
    type: claim.type,
    status: claim.status,
    ...(claim.openedByRole ? { openedByRole: claim.openedByRole } : {}),
  });
  const roleLabel = lease.role === "host" ? "Persona propietaria" : "Persona inquilina";
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const photos = claim.evidence.filter((file) => !file.isInvoice);
  const invoices = claim.evidence.filter((file) => file.isInvoice);

  return (
    <ClaimsShell roleLabel={roleLabel} propertyName={lease.property.name}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <Link
          href={claimsPath(lease.id)}
          className="animate-rise w-fit font-sans text-sm font-semibold text-signature"
        >
          ← Reclamos del alquiler
        </Link>

        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">
            {claimTypeLabel(claim.type).toUpperCase()}
          </p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            {claimTypeLabel(claim.type)}
          </h1>
          <p className="font-sans text-base text-muted">
            Estado: {claimStatusLabel(claim.status)}
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <section className="animate-rise-delayed flex flex-col gap-4 rounded-[20px] border border-line bg-white p-6">
          {claim.type !== "reporte" ? (
            <div>
              <p className="font-mono text-[11px] font-medium text-signature">MONTO</p>
              <p className="font-display text-[40px] font-semibold tracking-[-1.2px] text-forest">
                {formatDollars(minorUnitsToDollars(claim.amount))}
              </p>
            </div>
          ) : null}

          {claim.description ? (
            <div>
              <p className="font-mono text-[11px] font-medium text-signature">DESCRIPCIÓN</p>
              <p className="mt-1 font-sans text-sm leading-6 text-forest">{claim.description}</p>
            </div>
          ) : null}

          {claim.rentMonth ? (
            <p className="font-sans text-sm text-muted">Mes: {claim.rentMonth}</p>
          ) : null}

          {claim.decisionSummary ? (
            <div className="rounded-xl bg-mist px-3.5 py-3">
              <p className="font-mono text-[11px] font-medium text-signature">DECISIÓN</p>
              <p className="mt-1 font-sans text-sm text-forest">{claim.decisionSummary}</p>
            </div>
          ) : null}

          {photos.length > 0 ? (
            <div>
              <p className="font-mono text-[11px] font-medium text-signature">EVIDENCIA</p>
              <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {photos.map((file) => (
                  <li key={file.sha256} className="overflow-hidden rounded-xl border border-line">
                    <img src={file.url} alt="" className="h-28 w-full object-cover" />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {invoices.length > 0 ? (
            <div>
              <p className="font-mono text-[11px] font-medium text-signature">FACTURA</p>
              <ul className="mt-2 flex flex-col gap-1">
                {invoices.map((file) => (
                  <li key={file.sha256}>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-sans text-sm font-semibold text-signature"
                    >
                      Ver factura o cotización
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {actions.length > 0 ? (
          <section className="animate-rise-late flex max-w-2xl flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-[25px] font-semibold text-forest">Responder</h2>

            {actions.includes("accept_delivery") ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onAcceptDelivery()}
                className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
              >
                Aceptar y devolver el depósito
              </button>
            ) : null}

            {actions.includes("acknowledge") ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onAcceptDelivery()}
                className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
              >
                Confirmar que revisará el reporte
              </button>
            ) : null}

            {actions.includes("discount") ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onDiscount()}
                className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
              >
                Aceptar descuento del depósito
              </button>
            ) : null}

            {actions.includes("pay") ? (
              <div className="flex flex-col gap-2 rounded-xl bg-mist p-3.5">
                <label className="flex flex-col gap-1.5">
                  <span className="font-sans text-sm font-semibold text-forest">
                    Comprobante de pago
                  </span>
                  <input
                    type="file"
                    accept="image/*,application/pdf,.xml"
                    onChange={(event) => setReceipt(event.target.files?.[0] ?? null)}
                    className="font-sans text-sm"
                  />
                </label>
                <button
                  type="button"
                  disabled={busy || !receipt}
                  onClick={() => {
                    if (receipt) {
                      void onPay(receipt);
                    }
                  }}
                  className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
                >
                  Enviar pago
                </button>
              </div>
            ) : null}

            {actions.includes("confirm_payment") ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onConfirmPayment()}
                className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
              >
                Confirmar pago recibido
              </button>
            ) : null}

            {actions.includes("dispute") ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onDispute()}
                className="btn h-11 min-h-0 rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
              >
                Disputar y pedir mediación
              </button>
            ) : null}
          </section>
        ) : (
          <section className="animate-rise-late rounded-[20px] border border-line bg-white p-6">
            <p className="font-sans text-sm text-muted">
              {claim.status === "en_mediacion" || claim.status === "disputado"
                ? "Este reclamo está en mediación. La plataforma revisará la evidencia."
                : claim.status === "resuelto"
                  ? "Este reclamo ya quedó resuelto."
                  : "No hay acciones pendientes para usted en este reclamo."}
            </p>
          </section>
        )}

        {error ? (
          <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </ClaimsShell>
  );
}
