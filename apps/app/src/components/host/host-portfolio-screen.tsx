"use client";

import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import { formatDollars } from "@/lib/money/format";
import type { HostListing } from "@/lib/properties/types";

type HostPortfolioScreenProps = {
  listings: HostListing[];
};

const STATUS_LABEL = {
  occupied: "Alquilada",
  listed: "Publicada",
  draft: "Borrador",
} as const;

function coverUrl(listing: HostListing): string | null {
  const sorted = [...listing.property.photos].sort((left, right) => left.position - right.position);

  return sorted[0]?.url ?? null;
}

export function HostPortfolioScreen({ listings }: HostPortfolioScreenProps) {
  if (listings.length === 0) {
    return (
      <AppShell active="portfolio">
        <div className="flex max-w-3xl flex-col gap-6">
          <header className="animate-rise flex flex-col gap-1.5">
            <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
              ARRENDADOR / PRIMERA VEZ
            </p>
            <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
              Empiece su portafolio
            </h1>
            <p className="font-sans text-base leading-[22px] text-muted">
              Publique una vivienda, invite a su inquilino y proteja el depósito con Domi.
            </p>
          </header>

          <section className="animate-rise-delayed rounded-[24px] border border-dashed border-line bg-white p-8 text-center">
            <p className="font-display text-xl font-semibold text-forest">Aún no tiene viviendas</p>
            <p className="mt-2 font-sans text-sm text-muted">
              Agregue fotos, renta y dirección. Luego podrá generar la invitación.
            </p>
            <Link
              href="/arrendador/nueva"
              className="btn mt-6 h-11 min-h-0 rounded-full border-none bg-forest px-6 font-sans text-sm font-semibold text-white hover:bg-signature"
            >
              Agregar su primera vivienda
            </Link>
          </section>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="portfolio">
      <div className="flex max-w-[1200px] flex-col gap-5">
        <header className="animate-rise flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
              ARRENDADOR / PORTAFOLIO
            </p>
            <h1 className="font-display text-[35px] font-semibold leading-[43px] tracking-[-1.3px] text-forest">
              Su portafolio
            </h1>
            <p className="font-sans text-base leading-[22px] text-muted">
              {listings.length} viviendas · depósitos y rentas en un solo lugar
            </p>
          </div>
          <Link
            href="/arrendador/nueva"
            className="btn h-11 min-h-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature"
          >
            Agregar vivienda
          </Link>
        </header>

        <ul className="animate-rise-delayed grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => {
            const imageUrl = coverUrl(listing);

            return (
              <li
                key={listing.property.id}
                className="flex flex-col overflow-hidden rounded-[24px] border border-line bg-white"
              >
                <div className="relative aspect-[4/3] bg-mist">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={listing.property.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      unoptimized
                    />
                  ) : null}
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 font-sans text-[11px] font-semibold text-forest">
                    {STATUS_LABEL[listing.status]}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-forest">
                      {listing.property.name}
                    </h2>
                    <p className="font-sans text-xs text-muted">
                      {listing.property.district}, {listing.property.canton}
                    </p>
                    {listing.monthlyRentDollars !== null ? (
                      <p className="mt-2 font-sans text-sm font-semibold text-forest">
                        {formatDollars(listing.monthlyRentDollars)} / mes
                      </p>
                    ) : (
                      <p className="mt-2 font-sans text-sm font-semibold text-muted">Sin renta definida</p>
                    )}
                    <p className="mt-1 font-sans text-xs text-muted">{listing.occupancyLabel}</p>
                  </div>
                  <Link
                    href={
                      listing.status === "draft"
                        ? "/arrendador/nueva"
                        : listing.nextActionLabel === "Registrar ingreso" && listing.leaseId
                          ? `/alquiler/${listing.leaseId}/entrada`
                          : listing.nextActionLabel === "Ver ingreso" && listing.leaseId
                            ? `/alquiler/${listing.leaseId}/entrada`
                            : listing.nextActionLabel === "Ver alquiler mensual" && listing.leaseId
                              ? `/alquiler/${listing.leaseId}/renta`
                              : listing.status === "occupied"
                                ? "/deposito"
                                : listing.nextActionLabel === "Continuar formalización" && listing.leaseId
                                  ? `/alquiler/${listing.leaseId}/formalizacion`
                                  : listing.leaseId
                                    ? `/arrendador/${listing.leaseId}/invitacion`
                                    : "/arrendador"
                    }
                    className="btn mt-auto h-10 min-h-0 rounded-full border border-line bg-mist font-sans text-xs font-semibold text-forest"
                  >
                    {listing.nextActionLabel}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </AppShell>
  );
}
