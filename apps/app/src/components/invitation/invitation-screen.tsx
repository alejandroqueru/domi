"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const location = `${invitation.property.district}, ${invitation.property.canton} · ${invitation.property.province}, Costa Rica`;
  const rent = formatDollars(minorUnitsToDollars(invitation.lease.rentAmount));
  const deposit = formatDollars(minorUnitsToDollars(invitation.lease.depositAmount));
  const contract = `Contrato: ${formatInvitationContractDate(invitation.lease.startDate)} – ${formatInvitationContractDate(invitation.lease.endDate)}`;
  const signInHref = `/iniciar-sesion?next=${encodeURIComponent(`/invitacion/${token}`)}`;

  useEffect(() => {
    const thumb = thumbRefs.current[photoIndex];

    if (thumb && typeof thumb.scrollIntoView === "function") {
      thumb.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [photoIndex]);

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
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
        <header className="animate-rise flex flex-col gap-2">
          <span className="w-fit rounded-full bg-[#e6f1e8] px-[11px] py-1.5 font-mono text-[11px] font-medium text-signature">
            INVITACIÓN DE ALQUILER
          </span>
          <h1 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.8px] text-forest sm:text-[40px] sm:leading-[46px]">
            {invitation.property.name}
          </h1>
          <p className="flex items-center gap-1.5 font-sans text-sm text-forest sm:text-base">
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

        <div className="animate-rise-delayed flex flex-col gap-5 lg:flex-row lg:items-start">
          <section className="flex min-w-0 flex-1 flex-col gap-3.5">
            <div className="relative h-[220px] w-full overflow-hidden rounded-[20px] bg-[#d9e5dc] sm:h-[300px] lg:h-[340px]">
              {photos.length > 0 ? (
                <div
                  data-testid="invitation-photo-track"
                  className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                  style={{ transform: `translateX(-${photoIndex * 100}%)` }}
                >
                  {photos.map((photo, index) => (
                    <div key={photo.id} className="relative h-full w-full shrink-0 grow-0 basis-full">
                      <Image
                        src={photo.url}
                        alt={`${invitation.property.name}, foto ${index + 1}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 640px"
                        unoptimized
                        priority={index === 0}
                      />
                    </div>
                  ))}
                </div>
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
                    className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform duration-200 hover:scale-105"
                  >
                    <span data-direction="previous" className="inline-flex -scale-x-100">
                      <Image src="/figma/invitation/icon-arrow.svg" alt="" width={18} height={18} />
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Foto siguiente"
                    onClick={showNext}
                    className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform duration-200 hover:scale-105"
                  >
                    <span data-direction="next" className="inline-flex">
                      <Image src="/figma/invitation/icon-arrow.svg" alt="" width={18} height={18} />
                    </span>
                  </button>
                  <span className="absolute bottom-3 right-3 rounded-full bg-forest/90 px-2.5 py-1.5 font-mono text-[11px] font-medium text-white backdrop-blur-sm">
                    {String(photoIndex + 1).padStart(2, "0")} /{" "}
                    {String(photos.length).padStart(2, "0")}
                  </span>
                </>
              ) : null}
            </div>

            {photos.length > 1 ? (
              <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
                {photos.map((photo, index) => {
                  const isActive = index === photoIndex;

                  return (
                    <button
                      key={photo.id}
                      ref={(node) => {
                        thumbRefs.current[index] = node;
                      }}
                      type="button"
                      aria-label={`Ver foto ${index + 1}`}
                      aria-current={isActive ? "true" : undefined}
                      onClick={() => setPhotoIndex(index)}
                      className={[
                        "relative aspect-[4/3] h-[72px] shrink-0 overflow-hidden rounded-xl bg-[#d9e5dc] transition-[opacity,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-20",
                        isActive
                          ? "scale-100 opacity-100 shadow-[0_0_0_3px_#0a3324]"
                          : "scale-[0.96] opacity-70 hover:opacity-100",
                      ].join(" ")}
                    >
                      <Image
                        src={photo.url}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="120px"
                        unoptimized
                      />
                    </button>
                  );
                })}
              </div>
            ) : null}
          </section>

          <aside className="flex w-full flex-col gap-3 lg:w-[360px] lg:shrink-0">
            <section className="flex flex-col gap-3.5 rounded-[20px] bg-forest p-5 text-white">
              <h2 className="font-display text-xl font-semibold">Condiciones del alquiler</h2>
              <div className="flex gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-sm text-[#c6e3d3]">Alquiler mensual</p>
                  <p className="font-display text-[28px] font-semibold tracking-[-0.8px]">{rent}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-sm text-[#c6e3d3]">Depósito de garantía</p>
                  <p className="font-display text-[28px] font-semibold tracking-[-0.8px]">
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
                  className="btn h-12 min-h-0 w-full rounded-full border-none bg-lime font-sans text-[15px] font-semibold text-[#0a3324] hover:bg-[#c5f57a] disabled:opacity-70"
                >
                  {busy ? "Aceptando…" : "Aceptar invitación"}
                  <span aria-hidden className="ml-2">
                    →
                  </span>
                </button>
              ) : (
                <Link
                  href={signInHref}
                  className="btn h-12 min-h-0 w-full rounded-full border-none bg-lime font-sans text-[15px] font-semibold text-[#0a3324] hover:bg-[#c5f57a]"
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
