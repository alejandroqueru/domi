"use client";

import { SettlementShell } from "@/components/settlement/settlement-shell";
import {
  canRequestSettlementMediation,
  canSignSettlement,
  hasPartySigned,
} from "@/lib/settlement/settlement-status";
import type { SettlementLease, SettlementView } from "@/lib/settlement/settlement-types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type SettlementScreenProps = {
  lease: SettlementLease;
  settlement: SettlementView | null;
  refunded: boolean;
  busy: boolean;
  error: string | null;
  now: Date;
  onStart: () => Promise<void>;
  onSign: () => Promise<void>;
  onRequestMediation: () => Promise<void>;
};

export function SettlementScreen({
  lease,
  settlement,
  refunded,
  busy,
  error,
  now,
  onStart,
  onSign,
  onRequestMediation,
}: SettlementScreenProps) {
  const roleLabel = lease.role === "host" ? "Persona propietaria" : "Persona inquilina";
  const location = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;
  const canStart =
    !settlement &&
    !refunded &&
    (lease.status === "finalizado" || lease.status === "en_reclamo");
  const signedByMe = settlement ? hasPartySigned(lease.role, settlement) : false;
  const canSign = settlement ? canSignSettlement(lease.role, settlement, now) : false;
  const canMediate = settlement
    ? canRequestSettlementMediation(lease.role, settlement, now)
    : false;

  return (
    <SettlementShell roleLabel={roleLabel} propertyName={lease.property.name}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">CIERRE DEL DEPÓSITO</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[48px]">
            Liquidación Domi
          </h1>
          <p className="font-sans text-base text-muted">
            El depósito se reparte solo al final, con las firmas de ambas partes o por mediación.
          </p>
          <p className="font-sans text-sm font-semibold text-signature">{location}</p>
        </header>

        <section className="animate-rise-delayed rounded-[20px] border border-line bg-white p-6">
          <p className="font-mono text-[11px] font-medium text-signature">DEPÓSITO</p>
          <p className="font-display text-[40px] font-semibold tracking-[-1.2px] text-forest">
            {formatDollars(minorUnitsToDollars(lease.depositAmount))}
          </p>
        </section>

        {refunded ? (
          <section className="animate-rise-delayed rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-[25px] font-semibold text-forest">
              Depósito devuelto
            </h2>
            <p className="mt-2 font-sans text-sm leading-6 text-muted">
              Sin descuentos pendientes, el depósito volvió completo a la persona inquilina.
            </p>
          </section>
        ) : null}

        {settlement?.released ? (
          <section className="animate-rise-delayed rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-[25px] font-semibold text-forest">Reparto enviado</h2>
            <p className="mt-2 font-sans text-sm leading-6 text-muted">
              El depósito ya se repartió según lo firmado.
            </p>
          </section>
        ) : null}

        {settlement && !settlement.released ? (
          <section className="animate-rise-delayed flex flex-col gap-4 rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-[25px] font-semibold text-forest">Reparto propuesto</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-mist px-3.5 py-3">
                <p className="font-mono text-[11px] font-medium text-signature">INQUILINO</p>
                <p className="font-display text-2xl font-semibold text-forest">
                  {formatDollars(minorUnitsToDollars(settlement.toTenant))}
                </p>
                <p className="mt-1 font-sans text-xs text-muted">
                  {settlement.tenantSigned ? "Firmado" : "Pendiente de firma"}
                </p>
              </div>
              <div className="rounded-xl bg-mist px-3.5 py-3">
                <p className="font-mono text-[11px] font-medium text-signature">PROPIETARIO</p>
                <p className="font-display text-2xl font-semibold text-forest">
                  {formatDollars(minorUnitsToDollars(settlement.toLandlord))}
                </p>
                <p className="mt-1 font-sans text-xs text-muted">
                  {settlement.landlordSigned ? "Firmado" : "Pendiente de firma"}
                </p>
              </div>
            </div>

            {settlement.mediationRequested ? (
              <p className="font-sans text-sm text-muted">
                Se pidió mediación. La plataforma revisará este reparto.
              </p>
            ) : (
              <p className="font-sans text-sm text-muted">
                Plazo para firmar hasta{" "}
                {new Intl.DateTimeFormat("es-CR", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "America/Costa_Rica",
                }).format(new Date(settlement.expiresAt))}
                .
              </p>
            )}

            {signedByMe && !settlement.mediationRequested ? (
              <p className="font-sans text-sm font-semibold text-forest">
                Usted ya firmó. Esperamos a la otra parte.
              </p>
            ) : null}

            {canSign ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onSign()}
                className="btn h-11 min-h-0 w-fit rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
              >
                {busy ? "Firmando…" : "Firmar el reparto"}
              </button>
            ) : null}

            {canMediate ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void onRequestMediation()}
                className="btn h-11 min-h-0 w-fit rounded-full border border-line bg-white px-5 font-sans text-sm font-semibold text-forest"
              >
                Pedir mediación
              </button>
            ) : null}
          </section>
        ) : null}

        {canStart ? (
          <section className="animate-rise-late flex flex-col gap-3 rounded-[20px] border border-line bg-white p-6">
            <h2 className="font-display text-[25px] font-semibold text-forest">Iniciar cierre</h2>
            <p className="font-sans text-sm leading-6 text-muted">
              Si no hay descuentos, el depósito vuelve completo. Si los hay, se arma un reparto para
              que ambas partes firmen.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onStart()}
              className="btn h-11 min-h-0 w-fit rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white"
            >
              {busy ? "Preparando…" : "Iniciar cierre del depósito"}
            </button>
          </section>
        ) : null}

        {!canStart && !settlement && !refunded ? (
          <section className="animate-rise-late rounded-[20px] border border-line bg-white p-6">
            <p className="font-sans text-sm text-muted">
              El cierre estará disponible cuando el alquiler termine y venza el plazo de reclamos.
            </p>
          </section>
        ) : null}

        {error ? (
          <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </SettlementShell>
  );
}
