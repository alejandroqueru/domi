"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { PropertyCard } from "@/components/hub/property-card";
import { AppShell } from "@/components/shell/app-shell";
import {
  DEMO_CRC_PER_DOLLAR,
  filterDemoProperties,
  listDemoProperties,
  type PropertyCategory,
} from "@/lib/demo/properties";

const FILTERS: { id: PropertyCategory; label: string }[] = [
  { id: "all", label: "Todos los alquileres" },
  { id: "house", label: "Casas" },
  { id: "apartment", label: "Apartamentos" },
  { id: "beach", label: "Casas de playa" },
];

export function HubScreen() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PropertyCategory>("all");

  const properties = useMemo(
    () => filterDemoProperties({ category, query }),
    [category, query],
  );

  const totalCount = listDemoProperties().length;

  return (
    <AppShell active="hub">
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="animate-rise font-display text-[28px] font-semibold tracking-[-0.25px] text-forest">
              Hub de alquileres
            </h1>
            <p className="animate-rise-delayed mt-1 font-sans text-sm text-muted">
              Explore viviendas de ejemplo. Domi cuidará el depósito cuando conectemos el flujo real.
            </p>
          </div>
          <span className="animate-rise rounded-full bg-[#88d498] px-3 py-1.5 font-mono text-[11px] font-semibold text-forest">
            1 dólar digital = ₡{DEMO_CRC_PER_DOLLAR}
          </span>
        </header>

        <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full max-w-md">
            <span className="sr-only">Buscar ubicación</span>
            <Image
              src="/figma/shell/icon-search.svg"
              alt=""
              width={16}
              height={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Busque Escazú, Santa Ana, Tamarindo, Heredia…"
              className="input input-bordered h-[42px] w-full rounded-full border-line bg-white pl-11 pr-4 font-sans text-sm text-forest"
            />
          </label>

          <div className="flex flex-wrap gap-1">
            {FILTERS.map((filter) => {
              const selected = category === filter.id;
              const label =
                filter.id === "all" ? `${filter.label} (${totalCount})` : filter.label;

              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setCategory(filter.id)}
                  className={[
                    "btn h-auto min-h-0 rounded-full px-4 py-2.5 font-sans text-xs font-semibold tracking-[0.25px]",
                    selected
                      ? "border-none bg-forest text-white hover:bg-forest"
                      : "border border-line bg-white text-forest hover:bg-mist",
                  ].join(" ")}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {properties.length === 0 ? (
          <p className="rounded-[20px] border border-line bg-white p-8 font-sans text-sm text-muted">
            No encontramos viviendas con ese filtro. Pruebe otra búsqueda.
          </p>
        ) : (
          <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {properties.map((property, index) => (
              <div key={property.id} style={{ animationDelay: `${index * 80}ms` }}>
                <PropertyCard property={property} />
              </div>
            ))}
          </section>
        )}
      </div>
    </AppShell>
  );
}
