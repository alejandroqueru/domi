"use client";

import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import {
  DEMO_CRC_PER_DOLLAR,
  HUB_PREVIEW_PROPERTIES,
} from "@/lib/demo/hub-preview";
import { formatDollars } from "@/lib/money/format";

export function HubScreen() {
  return (
    <AppShell active="hub">
      <div className="flex max-w-[1200px] flex-col gap-6">
        <header className="animate-rise flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl flex-col gap-1.5">
            <p className="font-mono text-xs font-medium tracking-[0.65px] text-signature">
              VISTA DE EJEMPLO
            </p>
            <h1 className="font-display text-[28px] font-semibold tracking-[-0.25px] text-forest">
              Hub de alquileres
            </h1>
            <p className="font-sans text-sm leading-6 text-muted">
              Estas viviendas son una anticipación visual. El alquiler real empieza cuando su
              anfitrión le envía una invitación; entonces aparece en Mi hogar.
            </p>
          </div>
          <span className="rounded-full bg-[#88d498] px-3 py-1.5 font-mono text-[11px] font-semibold text-forest">
            1 dólar digital = ₡{DEMO_CRC_PER_DOLLAR}
          </span>
        </header>

        <section className="animate-rise-delayed grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {HUB_PREVIEW_PROPERTIES.map((property) => (
            <article
              key={property.id}
              className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-[15px]"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
                <Image
                  src={property.coverImage}
                  alt={property.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 360px"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[10px] font-semibold text-forest">
                  EJEMPLO
                </span>
              </div>
              <div className="flex flex-col gap-1 px-0.5">
                <h2 className="font-display text-lg font-semibold text-forest">{property.name}</h2>
                <p className="font-sans text-sm text-muted">
                  {property.district}, {property.canton}
                </p>
                <p className="pt-1 font-display text-xl font-semibold text-forest">
                  {formatDollars(property.monthlyRentDollars)}
                  <span className="ml-1 font-sans text-sm font-normal text-muted">/ mes</span>
                </p>
                <p className="font-mono text-[12px] text-muted">
                  {property.areaSqm} m² · {property.bedrooms} hab · {property.bathrooms} baños
                </p>
              </div>
            </article>
          ))}
        </section>

        <section className="animate-rise-late flex flex-col gap-3 rounded-[24px] border border-line bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-forest">¿Ya tiene invitación?</h2>
            <p className="mt-1 font-sans text-sm text-muted">
              Ábrala desde el enlace o el código QR. Su hogar, renta y depósito quedan en Mi hogar.
            </p>
          </div>
          <Link
            href="/mi-hogar"
            className="btn h-11 min-h-0 shrink-0 rounded-full border-none bg-forest px-5 font-sans text-sm font-semibold text-white hover:bg-signature"
          >
            Ir a Mi hogar
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
