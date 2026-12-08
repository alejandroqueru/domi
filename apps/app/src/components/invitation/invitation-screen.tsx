"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatedDomi } from "@/components/brand/animated-domi";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { formatInvitationContractDate } from "@/lib/invitations/format";
import { invitationErrorMessage } from "@/lib/invitations/messages";
import type { InvitationView } from "@/lib/invitations/types";
import { formatDollars } from "@/lib/money/format";
import { minorUnitsToDollars } from "@/lib/money/units";

type InvitationScreenProps = {
  invitation: InvitationView;
  signedIn: boolean;
  token: string;
  onAccept: () => Promise<string | null>;
};

function sortedPhotos(photos: InvitationView["property"]["photos"]) {
  return [...photos].sort((left, right) => left.position - right.position);
}

export function InvitationScreen({
  invitation,
  signedIn,
  token,
  onAccept,
}: InvitationScreenProps) {
  const photos = sortedPhotos(invitation.property.photos);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activePhoto = photos[photoIndex] ?? null;
  const location = `${invitation.property.district}, ${invitation.property.canton} · ${invitation.property.province}, Costa Rica`;
  const rent = formatDollars(minorUnitsToDollars(invitation.lease.rentAmount));
  const deposit = formatDollars(minorUnitsToDollars(invitation.lease.depositAmount));
  const contract = `Contrato: ${formatInvitationContractDate(invitation.lease.startDate)} – ${formatInvitationContractDate(invitation.lease.endDate)}`;
  const signInHref = `/iniciar-sesion?next=${encodeURIComponent(`/invitacion/${token}`)}`;

  async function handleAccept() {
    setBusy(true);
    setError(null);

    const code = await onAccept();

    if (code) {
      setError(invitationErrorMessage(code));
      setBusy(false);
    }
  }

  function showPrevious() {
    if (photos.length === 0) {
      return;
    }

    setPhotoIndex((current) => (current === 0 ? photos.length - 1 : current - 1));
  }

  function showNext() {
    if (photos.length === 0) {
      return;
    }

    setPhotoIndex((current) => (current + 1) % photos.length);
  }

  return (
    <InvitationShell navLabel={signedIn ? "Sesión iniciada" : "Alquileres en Costa Rica"}>
      <div className="flex flex-col gap-7 px-5 py-8 sm:px-[72px] sm:py-[38px]">
        <header className="animate-rise flex flex-col gap-2">
          <span className="w-fit rounded-full bg-[#e6f1e8] px-[11px] py-1.5 font-mono text-[11px] font-medium text-signature">
            INVITACIÓN DE ALQUILER
          </span>
          <h1 className="font-display text-[36px] font-semibold leading-tight tracking-[-1.2px] text-forest sm:text-[55px] sm:leading-[62px]">
            {invitation.property.name}
          </h1>
          <p className="flex items-center gap-1.5 font-sans text-base text-forest">
            <Image
              src="/figma/invitation/icon-location.svg"
              alt=""
              width={17}
              height={17}
              className="size-[17px]"
            />
            {location}
          </p>
        </header>

        <div className="animate-rise-delayed flex flex-col gap-7 lg:flex-row">
          <section className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="relative aspect-[654/400] overflow-hidden rounded-[20px] bg-[#d9e5dc]">
              {activePhoto ? (
                <Image
                  src={activePhoto.url}
                  alt={invitation.property.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 654px"
                  unoptimized
                />
              ) : (
                <div className="flex h-full items-center justify-center font-sans text-sm text-muted">
                  Sin fotos todavía
                </div>
              )}

              {photos.length > 1 ? (
                <>
                  <button
                    type="button"
                    aria-label="Foto anterior"
                    onClick={showPrevious}
                    className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white"
                  >
                    <Image src="/figma/invitation/icon-arrow.svg" alt="" width={20} height={20} />
                  </button>
                  <button
                    type="button"
                    aria-label="Foto siguiente"
                    onClick={showNext}
                    className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white"
                  >
                    <Image
                      src="/figma/invitation/icon-arrow.svg"
                      alt=""
                      width={20}
                      height={20}
                      className="rotate-180"
                    />
                  </button>
                  <span className="absolute bottom-3 right-3 rounded-full bg-forest px-2.5 py-1.5 font-mono text-[11px] font-medium text-white">
                    {String(photoIndex + 1).padStart(2, "0")} /{" "}
                    {String(photos.length).padStart(2, "0")}
                  </span>
                </>
              ) : null}
            </div>

            {photos.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto">
                {photos.map((photo, index) => (
                  <button
                    key={photo.id}
                    type="button"
                    aria-label={`Ver foto ${index + 1}`}
                    onClick={() => setPhotoIndex(index)}
                    className={[
                      "relative h-[68px] w-[110px] shrink-0 overflow-hidden rounded-[10px]",
                      index === photoIndex ? "ring-[3px] ring-signature" : "",
                    ].join(" ")}
                  >
                    <Image
                      src={photo.url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="110px"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </section>

          <aside className="flex w-full flex-col gap-3.5 lg:w-[454px] lg:shrink-0">
            <section className="flex flex-col gap-4 rounded-[20px] bg-forest p-6 text-white">
              <h2 className="font-display text-2xl font-semibold">Condiciones del alquiler</h2>
              <div className="flex gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-sm text-[#c6e3d3]">Alquiler mensual</p>
                  <p className="font-display text-[32px] font-semibold tracking-[-0.96px]">{rent}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-sm text-[#c6e3d3]">Depósito de garantía</p>
                  <p className="font-display text-[32px] font-semibold tracking-[-0.96px]">
                    {deposit}
                  </p>
                </div>
              </div>
              <p className="font-mono text-[11px] font-medium text-[#c6e3d3]">
                Montos en dólares digitales
              </p>
              <div className="h-px bg-[#356451]" />
              <div className="flex flex-col gap-1 font-sans text-sm">
                <p className="font-semibold">{contract}</p>
                <p className="text-[#c6e3d3]">
                  Pago: el día {invitation.lease.paymentDay} de cada mes
                </p>
              </div>

              {signedIn ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleAccept}
                  className="btn h-12 min-h-0 w-full rounded-full border-none bg-[#a8e9ad] font-sans text-[15px] font-semibold text-forest hover:bg-lime disabled:opacity-70"
                >
                  {busy ? "Aceptando…" : "Aceptar invitación"}
                  <span aria-hidden className="ml-2">
                    →
                  </span>
                </button>
              ) : (
                <Link
                  href={signInHref}
                  className="btn h-12 min-h-0 w-full rounded-full border-none bg-[#a8e9ad] font-sans text-[15px] font-semibold text-forest hover:bg-lime"
                >
                  Inicie sesión para aceptar
                  <span aria-hidden className="ml-2">
                    →
                  </span>
                </Link>
              )}

              <p className="font-sans text-xs text-[#c6e3d3]">
                {signedIn
                  ? "Aceptar no realiza ningún cobro."
                  : "Puede ver los detalles sin iniciar sesión."}
              </p>

              {error ? (
                <p className="rounded-xl bg-[#fde8e8] px-3 py-2 font-sans text-sm text-[#8b1e1e]" role="alert">
                  {error}
                </p>
              ) : null}
            </section>

            <section className="flex items-center gap-2.5 rounded-2xl bg-[#e6f1e8] px-3.5 py-3">
              <div className="flex h-[52px] w-[62px] items-center justify-center overflow-hidden">
                <AnimatedDomi className="origin-center scale-[0.72]" />
              </div>
              <div className="min-w-0">
                <p className="font-sans text-sm font-semibold text-forest">
                  Domi protege su depósito
                </p>
                <p className="font-sans text-xs text-muted">Lo mantiene separado del alquiler.</p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </InvitationShell>
  );
}
