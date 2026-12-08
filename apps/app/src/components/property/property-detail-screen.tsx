"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PropertyAmenities } from "@/components/property/property-amenities";
import { PropertyLocation } from "@/components/property/property-location";
import { AppShell } from "@/components/shell/app-shell";
import { dollarsToColones, type DemoProperty } from "@/lib/demo/properties";
import { formatColones, formatDollars } from "@/lib/money/format";

type PropertyDetailScreenProps = {
  property: DemoProperty;
};

export function PropertyDetailScreen({ property }: PropertyDetailScreenProps) {
  const [activeImage, setActiveImage] = useState(property.gallery[0] ?? property.coverImage);
  const totalDue = property.monthlyRentDollars + property.depositDollars;

  return (
    <AppShell active="hub">
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/hub"
            className="btn h-auto min-h-0 gap-1 rounded-full border border-line bg-white px-4 py-2 font-sans text-xs font-semibold tracking-[0.25px] text-forest hover:bg-mist"
          >
            <Image src="/figma/shell/icon-back.svg" alt="" width={16} height={16} />
            Volver al Hub
          </Link>
          <span className="rounded-full bg-[#d2f4e5] px-3 py-1.5 font-sans text-xs font-semibold tracking-[0.25px] text-forest">
            Listado verificado · Domi
          </span>
        </header>

        <div className="grid gap-6 xl:grid-cols-12">
          <div className="flex flex-col gap-4 xl:col-span-7">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] border border-line bg-[#e2ebe6]">
              <Image
                src={activeImage}
                alt={property.name}
                fill
                className="animate-rise object-cover"
                sizes="(max-width: 1280px) 100vw, 58vw"
                priority
              />
              <span className="absolute bottom-3 right-3 rounded-full bg-forest/80 px-3 py-1 font-mono text-[11px] text-white backdrop-blur">
                {property.gallery.length} fotos
              </span>
            </div>

            {property.gallery.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {property.gallery.map((image, index) => {
                  const selected = image === activeImage;

                  return (
                    <button
                      key={image}
                      type="button"
                      onClick={() => setActiveImage(image)}
                      className={[
                        "relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border transition-all",
                        selected ? "border-signature ring-2 ring-signature/30" : "border-line opacity-80 hover:opacity-100",
                      ].join(" ")}
                      aria-label={`Ver foto ${index + 1}`}
                    >
                      <Image src={image} alt="" fill className="object-cover" sizes="112px" />
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="animate-rise">
              <h1 className="font-display text-[28px] font-semibold tracking-[-0.25px] text-forest">
                {property.name}
              </h1>
              <p className="mt-1 font-sans text-base text-muted">
                {property.district}, {property.canton} · {property.province}, Costa Rica
              </p>
              <p className="mt-2 font-sans text-sm font-semibold text-signature">{property.moveInLabel}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Área", value: `${property.areaSqm} m²` },
                { label: "Habitaciones", value: `${property.bedrooms}` },
                { label: "Baños", value: `${property.bathrooms}` },
                { label: "Parqueos", value: `${property.parkingSpots}` },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-line bg-white px-3 py-3">
                  <p className="font-sans text-xs text-muted">{item.label}</p>
                  <p className="font-sans text-sm font-semibold text-forest">{item.value}</p>
                </div>
              ))}
            </div>

            <section className="animate-rise-delayed rounded-[20px] border border-line bg-white p-5">
              <h2 className="font-display text-lg font-semibold text-forest">Sobre esta vivienda</h2>
              <p className="mt-2 font-sans text-sm leading-6 text-muted">{property.description}</p>
            </section>

            <section className="rounded-[20px] border border-line bg-white p-5">
              <h2 className="font-display text-lg font-semibold text-forest">Detalles adicionales</h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {property.additionalDetails.map((detail) => (
                  <div
                    key={detail.label}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-mist/60 px-3 py-3"
                  >
                    <dt className="font-sans text-xs text-muted">{detail.label}</dt>
                    <dd className="text-right font-sans text-sm font-semibold text-forest">{detail.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <PropertyAmenities amenities={property.amenities} />

            <PropertyLocation location={property.location} />

            <section className="rounded-[20px] border border-line bg-white p-5">
              <h2 className="font-display text-lg font-semibold text-forest">Cómo protege Domi el depósito</h2>
              <ul className="mt-3 space-y-2 font-sans text-sm leading-6 text-muted">
                <li>El depósito queda aparte hasta el cierre del alquiler.</li>
                <li>Los descuentos solo ocurren con evidencia o acuerdo entre las partes.</li>
                <li>Usted ve el estado del depósito en la app, sin jerga técnica.</li>
              </ul>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-line bg-white p-4">
              <div className="flex items-center gap-2">
                <Image
                  src={property.hostAvatar}
                  alt=""
                  width={44}
                  height={44}
                  className="size-11 rounded-full object-cover"
                />
                <div>
                  <p className="font-sans text-sm font-semibold text-forest">
                    {property.hostName} · Anfitrión
                  </p>
                  <p className="font-mono text-[11px] text-muted">
                    {property.hostHomesCount} viviendas verificadas
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn h-auto min-h-0 rounded-full border border-line bg-mist px-4 py-2.5 font-sans text-xs font-semibold text-forest"
                disabled
                title="Disponible cuando conectemos mensajería"
              >
                Enviar mensaje
              </button>
            </div>
          </div>

          <aside className="animate-rise-late flex h-fit flex-col gap-4 rounded-[28px] bg-forest p-6 text-white xl:sticky xl:top-8 xl:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-sans text-sm font-semibold tracking-[0.1px]">Checkout con Domi</h2>
              <span className="rounded-full bg-[#88d498] px-2.5 py-0.5 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest">
                Depósito protegido
              </span>
            </div>

            <div>
              <p className="font-display text-4xl font-semibold tracking-[-0.5px]">
                {formatDollars(property.monthlyRentDollars)}
                <span className="ml-2 font-display text-base font-medium text-sage">/ mes</span>
              </p>
              <p className="mt-1 font-mono text-[11px] text-sage">
                {formatColones(dollarsToColones(property.monthlyRentDollars))} por mes
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-[20px] border border-white/15 bg-[#124734] p-4">
              <div className="flex items-center justify-between gap-3 font-sans text-sm">
                <span className="text-sage">Primera renta</span>
                <span className="font-mono text-[13px]">{formatDollars(property.monthlyRentDollars)}</span>
              </div>
              <div className="flex items-start justify-between gap-3 font-sans text-sm">
                <span className="text-sage">
                  Depósito de un mes
                  <br />
                  (protegido por Domi)
                </span>
                <span className="text-right font-mono text-[13px]">{formatDollars(property.depositDollars)}</span>
              </div>
              <div className="my-1 h-px bg-white/15" />
              <div className="flex items-start justify-between gap-3">
                <span className="font-sans text-sm font-semibold">Total a pagar hoy</span>
                <div className="text-right">
                  <p className="font-sans text-sm font-semibold text-[#88d498]">{formatDollars(totalDue)}</p>
                  <p className="font-mono text-[11px] text-sage">
                    {formatColones(dollarsToColones(totalDue))}
                  </p>
                </div>
              </div>
            </div>

            <Link
              href={`/hub/${property.id}/revisar`}
              className="btn h-auto min-h-0 w-full rounded-full border-none bg-[#88d498] py-4 font-sans text-sm font-semibold text-forest hover:bg-lime"
            >
              Depositar y firmar el alquiler
            </Link>

            <p className="text-center font-sans text-xs leading-4 tracking-[0.1px] text-sage">
              El depósito queda aparte para reparaciones y el cierre del contrato. En esta demo el
              flujo es visual y aún no mueve dinero.
            </p>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
