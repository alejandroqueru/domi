"use client";

import Image from "next/image";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { AnimatedDomi } from "@/components/brand/animated-domi";
import { AppShell } from "@/components/shell/app-shell";
import { formatInvitationExpiry } from "@/lib/invitations/format";
import type { HostInviteView } from "@/lib/invitations/types";

type HostInviteScreenProps = {
  view: HostInviteView;
  shareLink: string | null;
  busy: boolean;
  error: string | null;
  onGenerate: () => Promise<void>;
  onRevoke: () => Promise<void>;
};

function coverUrl(view: HostInviteView): string | null {
  const sorted = [...view.property.photos].sort((left, right) => left.position - right.position);

  return sorted[0]?.url ?? null;
}

export function HostInviteScreen({
  view,
  shareLink,
  busy,
  error,
  onGenerate,
  onRevoke,
}: HostInviteScreenProps) {
  const [copied, setCopied] = useState(false);
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const imageUrl = coverUrl(view);
  const isActive = Boolean(view.openInvitationExpiresAt) || Boolean(shareLink);
  const location = `${view.property.district}, ${view.property.canton} · ${view.property.province}`;

  async function handleCopy() {
    if (!shareLink) {
      return;
    }

    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AppShell active="portfolio">
      <div className="flex max-w-4xl flex-col gap-[22px]">
        <Link
          href="/arrendador"
          className="inline-flex w-fit items-center gap-1.5 font-sans text-[13px] font-semibold text-signature"
        >
          ← Mis propiedades
        </Link>

        <header className="animate-rise flex flex-col gap-1.5">
          <p className="font-mono text-[11px] font-medium tracking-[0.65px] text-signature">
            GESTIÓN DE ALQUILER
          </p>
          <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest sm:text-[50px] sm:leading-[57px]">
            Invitación de alquiler
          </h1>
          <p className="font-sans text-base leading-[23px] text-muted">
            Administre el acceso a la invitación de esta propiedad.
          </p>
        </header>

        <section className="animate-rise-delayed flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center">
          <div className="relative h-[68px] w-[104px] shrink-0 overflow-hidden rounded-[10px] bg-mist">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={view.property.name}
                fill
                className="object-cover"
                sizes="104px"
                unoptimized
              />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] font-medium text-signature">PROPIEDAD</p>
            <h2 className="font-display text-[22px] font-semibold text-forest">
              {view.property.name}
            </h2>
            <p className="font-sans text-sm text-muted">{location}</p>
          </div>
          <span className="w-fit rounded-full bg-[#e6f1e8] px-2.5 py-1.5 font-mono text-[11px] font-medium uppercase text-signature">
            {view.property.province} · CR
          </span>
        </section>

        {!isActive ? (
          <section className="animate-rise-late flex flex-col items-start gap-4 rounded-2xl border border-line bg-white p-7">
            <div className="rounded-[14px] bg-[#e6f1e8] p-3">
              <AnimatedDomi className="h-8 w-10" />
            </div>
            <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1.5 font-mono text-[11px] font-medium text-signature">
              SIN INVITACIÓN
            </span>
            <h2 className="font-display text-[34px] font-semibold tracking-[-1px] text-forest">
              Aún no hay una invitación
            </h2>
            <p className="max-w-xl font-sans text-[15px] leading-[21px] text-muted">
              Genere un enlace de un solo uso para invitar a la persona que va a alquilar esta
              propiedad.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={onGenerate}
              className="btn h-12 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-[15px] font-semibold text-white hover:bg-signature disabled:opacity-70"
            >
              {busy ? "Generando…" : "+ Generar invitación"}
            </button>
          </section>
        ) : (
          <div className="animate-rise-late flex flex-col gap-[18px] lg:flex-row">
            <section className="flex min-w-0 flex-1 flex-col gap-[18px] rounded-2xl border border-line bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-forest">
                  Enlace de invitación
                </h2>
                <span className="rounded-full bg-[#e6f1e8] px-2.5 py-1.5 font-mono text-[11px] font-medium text-signature">
                  ACTIVA
                </span>
              </div>
              <p className="font-sans text-[15px] leading-[21px] text-muted">
                Comparta el enlace con la persona que desea invitar. Solo se puede aceptar una vez.
              </p>

              {shareLink ? (
                <>
                  <div className="flex flex-col gap-2">
                    <p className="font-sans text-[13px] font-semibold text-forest">
                      Enlace para compartir
                    </p>
                    <div className="rounded-[10px] border border-line bg-mist px-2.5 py-3 font-mono text-[13px] text-forest break-all">
                      {shareLink}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="btn h-12 min-h-0 w-fit rounded-full border-none bg-forest px-5 font-sans text-[15px] font-semibold text-white hover:bg-signature"
                  >
                    {copied ? "Copiado" : "Copiar enlace"}
                  </button>
                </>
              ) : (
                <div className="rounded-[10px] border border-dashed border-line bg-mist p-4">
                  <p className="font-sans text-sm text-muted">
                    Hay una invitación activa
                    {view.openInvitationExpiresAt
                      ? ` hasta el ${formatInvitationExpiry(view.openInvitationExpiresAt)}`
                      : ""}
                    . Genere de nuevo para obtener un enlace y código QR nuevos; el enlace anterior
                    dejará de funcionar.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onGenerate}
                    className="btn mt-4 h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature disabled:opacity-70"
                  >
                    {busy ? "Generando…" : "Generar de nuevo"}
                  </button>
                </div>
              )}

              <div className="h-px bg-line" />

              {!confirmRevoke ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmRevoke(true)}
                  className="w-fit font-sans text-sm font-semibold text-[#9b352c]"
                >
                  Revocar invitación
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-sans text-sm text-muted">
                    ¿Anular el enlace actual? Quien lo tenga ya no podrá aceptarlo.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onRevoke}
                    className="btn h-10 min-h-0 rounded-full border-none bg-[#9b352c] px-4 font-sans text-sm font-semibold text-white"
                  >
                    Confirmar revocación
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmRevoke(false)}
                    className="font-sans text-sm font-semibold text-forest"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </section>

            <aside className="flex w-full flex-col items-center gap-2 rounded-2xl border border-line bg-white p-[21px] lg:w-[234px]">
              <h2 className="font-display text-lg font-semibold text-forest">Código QR</h2>
              {shareLink ? (
                <>
                  <QRCodeSVG value={shareLink} size={148} bgColor="#ffffff" fgColor="#0a3324" />
                  <p className="text-center font-sans text-[13px] leading-[19px] text-muted">
                    Escanéelo para abrir el mismo enlace.
                  </p>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 py-6">
                  <AnimatedDomi className="opacity-80" />
                  <p className="text-center font-sans text-[13px] leading-[19px] text-muted">
                    El código QR aparece cuando genera el enlace.
                  </p>
                </div>
              )}
            </aside>
          </div>
        )}

        {error ? (
          <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </AppShell>
  );
}
