"use client";

import { useState } from "react";
import { DomiProtectCard } from "@/components/formalization/domi-protect-card";
import { FormalizationShell } from "@/components/formalization/formalization-shell";
import { formatInvitationContractDate } from "@/lib/invitations/format";
import type { FormalizationLease, FormalizationPhase } from "@/lib/leases/formalization-types";
import { stepsForPhase } from "@/lib/leases/formalization-steps";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type AgreementScreenProps = {
  lease: FormalizationLease;
  phase: Extract<
    FormalizationPhase,
    "propose" | "waiting_proposal" | "sign" | "waiting_signature" | "waiting_rules" | "agreed"
  >;
  busy: boolean;
  error: string | null;
  onPropose: () => Promise<void>;
  onSign: () => Promise<void>;
};

function copyForPhase(phase: AgreementScreenProps["phase"], lease: FormalizationLease) {
  const propertyLine = `${lease.property.name} · ${lease.property.district}, ${lease.property.canton}`;

  if (phase === "propose") {
    return {
      roleLabel: "Persona propietaria",
      badge: "PROPUESTA DEL ACUERDO",
      title: "Prepare la propuesta de acuerdo",
      subtitle: "Revise las condiciones acordadas antes de firmar y enviar la propuesta.",
      propertyLine,
      statusBadge: "BORRADOR",
      actionTitle: "Firme y envíe la propuesta",
      actionBody:
        "Al enviar la propuesta, usted firma esta versión y solicita la firma de la persona inquilina.",
      actionLabel: "Firmar y enviar propuesta",
      actionKind: "propose" as const,
    };
  }

  if (phase === "sign") {
    return {
      roleLabel: "Persona inquilina",
      badge: "PROPUESTA RECIBIDA",
      title: "Revise y firme el acuerdo",
      subtitle: "Revise la propuesta de la persona propietaria antes de firmar.",
      propertyLine,
      statusBadge: "PARA FIRMA",
      actionTitle: "Firme para aceptar",
      actionBody:
        "Su firma confirma que acepta esta versión del acuerdo. Firmar no realiza ningún cobro.",
      actionLabel: "Firmar acuerdo",
      actionKind: "sign" as const,
    };
  }

  if (phase === "waiting_signature") {
    return {
      roleLabel: "Persona propietaria",
      badge: "PROPUESTA ENVIADA",
      title: "En espera de la firma",
      subtitle: "Su propuesta ya se envió a la persona inquilina. No tiene que hacer nada por ahora.",
      propertyLine,
      statusBadge: "PARA FIRMA",
      actionTitle: "Falta la firma de la persona inquilina",
      actionBody: "Le avisaremos cuando firme y quede registrado el acuerdo.",
      actionLabel: null,
      actionKind: "none" as const,
    };
  }

  if (phase === "waiting_proposal") {
    return {
      roleLabel: "Persona inquilina",
      badge: "REGLAS CONFIRMADAS",
      title: "En espera de la propuesta",
      subtitle: "La persona propietaria preparará y enviará la propuesta del acuerdo.",
      propertyLine,
      statusBadge: "EN ESPERA",
      actionTitle: "Falta la propuesta",
      actionBody: "Cuando la envíen, podrá revisar y firmar desde aquí.",
      actionLabel: null,
      actionKind: "none" as const,
    };
  }

  if (phase === "waiting_rules") {
    return {
      roleLabel: "Persona propietaria",
      badge: "INVITACIÓN ACEPTADA",
      title: "En espera de las reglas",
      subtitle: "La persona inquilina debe confirmar la lectura de las reglas antes de proponer.",
      propertyLine,
      statusBadge: "EN ESPERA",
      actionTitle: "Falta confirmar las reglas",
      actionBody: "Cuando lo haga, podrá preparar y enviar la propuesta.",
      actionLabel: null,
      actionKind: "none" as const,
    };
  }

  return {
    roleLabel: lease.role === "host" ? "Persona propietaria" : "Persona inquilina",
    badge: "ACUERDO REGISTRADO",
    title: "El acuerdo quedó registrado",
    subtitle: "Ambas partes firmaron. El siguiente paso es el depósito.",
    propertyLine,
    statusBadge: "FIRMADO",
    actionTitle: "Siguiente: depósito",
    actionBody: "El depósito ya puede desbloquearse en el siguiente paso del flujo.",
    actionLabel: null,
    actionKind: "none" as const,
  };
}

export function AgreementScreen({
  lease,
  phase,
  busy,
  error,
  onPropose,
  onSign,
}: AgreementScreenProps) {
  const [showRules, setShowRules] = useState(false);
  const copy = copyForPhase(phase, lease);
  const hostSigned = Boolean(lease.chainProposedAt);
  const tenantSigned = Boolean(lease.chainAgreedAt);
  const rent = formatDollars(minorUnitsToDollars(lease.rentAmount));
  const deposit = formatDollars(minorUnitsToDollars(lease.depositAmount));
  const term = `${formatInvitationContractDate(lease.startDate)} – ${formatInvitationContractDate(lease.endDate)}`;
  const version = `FIDU-${lease.id.slice(0, 8).toUpperCase()} · V1`;

  return (
    <FormalizationShell roleLabel={copy.roleLabel} steps={stepsForPhase(phase)}>
      <div className="flex flex-col gap-6 px-5 py-8 sm:px-[72px]">
        <header className="animate-rise flex flex-col gap-2">
          <p className="font-mono text-[11px] font-medium text-signature">{copy.badge}</p>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[50px] sm:leading-[57px]">
            {copy.title}
          </h1>
          <p className="font-sans text-base text-muted">{copy.subtitle}</p>
          <p className="font-sans text-sm font-semibold text-signature">{copy.propertyLine}</p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-6 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col gap-4 rounded-[20px] border border-line bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[25px] font-semibold text-forest">
                  Acuerdo de alquiler
                </h2>
                <p className="font-mono text-[10px] font-medium text-signature">{version}</p>
              </div>
              <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1 font-mono text-[10px] font-medium text-signature">
                {copy.statusBadge}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-mist p-3.5">
                <p className="font-sans text-[13px] text-muted">Alquiler mensual</p>
                <p className="font-sans text-[17px] font-semibold text-forest">{rent}</p>
              </div>
              <div className="rounded-xl bg-mist p-3.5">
                <p className="font-sans text-[13px] text-muted">Depósito de garantía</p>
                <p className="font-sans text-[17px] font-semibold text-forest">{deposit}</p>
              </div>
              <div className="rounded-xl bg-mist p-3.5">
                <p className="font-sans text-[13px] text-muted">Vigencia</p>
                <p className="font-sans text-[17px] font-semibold text-forest">{term}</p>
              </div>
              <div className="rounded-xl bg-mist p-3.5">
                <p className="font-sans text-[13px] text-muted">Día de pago</p>
                <p className="font-sans text-[17px] font-semibold text-forest">
                  Día {lease.paymentDay} de cada mes
                </p>
              </div>
            </div>
            <p className="font-mono text-[10px] font-medium text-signature">
              Montos en dólares digitales
            </p>

            <button
              type="button"
              onClick={() => setShowRules((open) => !open)}
              className="flex items-center justify-between gap-2 font-sans text-sm font-semibold text-forest"
            >
              <span>Reglas del depósito</span>
              <span className="text-signature">{showRules ? "Ocultar" : "Ver reglas"} →</span>
            </button>
            {showRules ? (
              <ul className="space-y-2 rounded-xl bg-mist p-4 font-sans text-sm text-muted">
                <li>Domi mantiene el depósito separado del alquiler.</li>
                <li>Las deducciones requieren evidencia y acuerdo de ambas partes.</li>
                <li>Si hay disputa, el monto permanece protegido hasta resolverla.</li>
                <li>Al finalizar, se revisa y se devuelve el saldo correspondiente.</li>
              </ul>
            ) : null}

            <div className="h-px bg-line" />

            <div className="flex flex-col gap-3">
              <h3 className="font-display text-[19px] font-semibold text-forest">Firmas</h3>
              <div className="flex items-center gap-2.5">
                <span className="flex size-[34px] items-center justify-center rounded-full border border-line bg-mist text-xs">
                  {hostSigned ? "✓" : "✎"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-[15px] font-semibold text-forest">
                    Persona propietaria
                  </p>
                  <p className="font-sans text-xs text-muted">Cuenta vinculada del anfitrión</p>
                </div>
                <span
                  className={[
                    "rounded-full px-2.5 py-1 font-mono text-[10px] font-medium",
                    hostSigned ? "bg-[#e6f1e8] text-signature" : "bg-mist text-muted",
                  ].join(" ")}
                >
                  {hostSigned ? "FIRMADO" : "PENDIENTE"}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex size-[34px] items-center justify-center rounded-full border border-line bg-mist text-xs">
                  {tenantSigned ? "✓" : "✎"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-[15px] font-semibold text-forest">Persona inquilina</p>
                  <p className="font-sans text-xs text-muted">Cuenta vinculada del inquilino</p>
                </div>
                <span
                  className={[
                    "rounded-full px-2.5 py-1 font-mono text-[10px] font-medium",
                    tenantSigned ? "bg-[#e6f1e8] text-signature" : "bg-mist text-muted",
                  ].join(" ")}
                >
                  {tenantSigned ? "FIRMADO" : "PENDIENTE"}
                </span>
              </div>
            </div>

            <p className="rounded-[10px] bg-[#e6f1e8] px-2.5 py-2 font-sans text-[13px] text-muted">
              Al completar las firmas, se guarda una constancia digital verificable de esta versión.
            </p>
          </section>

          <aside className="flex w-full flex-col gap-3.5 lg:w-[390px] lg:shrink-0">
            <section className="flex flex-col gap-3.5 rounded-[20px] bg-forest p-[23px] text-white">
              <h2 className="font-display text-[23px] font-semibold">{copy.actionTitle}</h2>
              <p className="font-sans text-[15px] leading-[21px] text-[#c6e3d3]">{copy.actionBody}</p>
              {copy.actionKind === "propose" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onPropose}
                  className="btn h-12 min-h-0 w-full rounded-full border-none bg-[#a8e9ad] font-sans text-[15px] font-semibold text-forest hover:bg-lime disabled:opacity-70"
                >
                  {busy ? "Firmando…" : copy.actionLabel}
                  <span aria-hidden className="ml-2">
                    →
                  </span>
                </button>
              ) : null}
              {copy.actionKind === "sign" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onSign}
                  className="btn h-12 min-h-0 w-full rounded-full border-none bg-[#a8e9ad] font-sans text-[15px] font-semibold text-forest hover:bg-lime disabled:opacity-70"
                >
                  {busy ? "Firmando…" : copy.actionLabel}
                </button>
              ) : null}
              <div className="h-px bg-[#356451]" />
              <div>
                <p className="font-sans text-[13px] font-semibold">Depósito bloqueado</p>
                <p className="mt-1 font-sans text-xs text-[#c6e3d3]">
                  Podrá hacer el depósito cuando ambas partes firmen y el acuerdo quede registrado.
                </p>
              </div>
              {error ? (
                <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
                  {error}
                </p>
              ) : null}
            </section>
            <DomiProtectCard />
          </aside>
        </div>
      </div>
    </FormalizationShell>
  );
}
