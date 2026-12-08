"use client";

import { useMemo, useState } from "react";
import { PropertyCard } from "@/components/hub/property-card";
import { PropertyListRow } from "@/components/hub/property-list-row";
import { AppShell } from "@/components/shell/app-shell";
import {
  DEMO_CRC_PER_DOLLAR,
  DEMO_USER_LOCATION,
  distanceKm,
  filterDemoProperties,
  listDemoProperties,
  sortDemoProperties,
  type PropertyCategory,
  type PropertySort,
} from "@/lib/demo/properties";

const FILTERS: { id: PropertyCategory; label: string }[] = [
  { id: "all", label: "Todos los alquileres" },
  { id: "house", label: "Casas" },
  { id: "apartment", label: "Apartamentos" },
  { id: "beach", label: "Casas de playa" },
];

const SORT_OPTIONS: { id: PropertySort; label: string }[] = [
  { id: "relevance", label: "Relevancia" },
  { id: "price_asc", label: "Precio: menor a mayor" },
  { id: "price_desc", label: "Precio: mayor a menor" },
  { id: "closest", label: "Más cerca de usted" },
];

type HubView = "grid" | "list";

function formatDistanceLabel(km: number): string {
  if (km < 1) {
    return `A ${(km * 1000).toFixed(0)} m de usted`;
  }

  return `A ${km.toFixed(1)} km de usted`;
}

export function HubScreen() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PropertyCategory>("all");
  const [sort, setSort] = useState<PropertySort>("relevance");
  const [view, setView] = useState<HubView>("grid");

  const properties = useMemo(() => {
    const filtered = filterDemoProperties({ category, query });

    return sortDemoProperties(filtered, sort, DEMO_USER_LOCATION);
  }, [category, query, sort]);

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

        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full max-w-md">
              <span className="sr-only">Buscar ubicación</span>
              <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted" aria-hidden>
                <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">
                  <path d="M6.333 2a4.333 4.333 0 1 0 2.733 7.7L13.067 14 14 13.067 9.8 8.867A4.333 4.333 0 0 0 6.333 2Zm0 1.333a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
                </svg>
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Busque Escazú, Santa Ana, Tamarindo, Heredia…"
                className="input input-bordered h-[42px] w-full rounded-full border border-line bg-white pl-11 pr-4 font-sans text-sm text-forest [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-cancel-button]:appearance-none"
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
          </div>

          <div className="flex flex-nowrap items-center justify-between gap-3 overflow-x-auto rounded-[18px] border border-line bg-white px-3 py-2.5">
            <label className="flex shrink-0 items-center gap-2 whitespace-nowrap font-sans text-xs font-semibold text-forest">
              <span className="whitespace-nowrap">Ordenar por</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as PropertySort)}
                className="select select-bordered h-9 min-h-0 w-auto min-w-[11rem] rounded-full border-line bg-mist px-3 font-sans text-xs font-semibold text-forest"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="ml-auto flex shrink-0 rounded-full border border-line bg-mist p-1">
              <button
                type="button"
                aria-pressed={view === "grid"}
                aria-label="Vista de cuadrícula"
                title="Cuadrícula"
                onClick={() => setView("grid")}
                className={[
                  "btn size-9 min-h-0 rounded-full border-none p-0",
                  view === "grid" ? "bg-forest text-white" : "bg-transparent text-muted shadow-none",
                ].join(" ")}
              >
                <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
                  <rect x="1.5" y="1.5" width="5" height="5" rx="1" />
                  <rect x="9.5" y="1.5" width="5" height="5" rx="1" />
                  <rect x="1.5" y="9.5" width="5" height="5" rx="1" />
                  <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
                </svg>
              </button>
              <button
                type="button"
                aria-pressed={view === "list"}
                aria-label="Vista de lista"
                title="Lista"
                onClick={() => setView("list")}
                className={[
                  "btn size-9 min-h-0 rounded-full border-none p-0",
                  view === "list" ? "bg-forest text-white" : "bg-transparent text-muted shadow-none",
                ].join(" ")}
              >
                <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
                  <rect x="1.5" y="2" width="13" height="2" rx="1" />
                  <rect x="1.5" y="7" width="13" height="2" rx="1" />
                  <rect x="1.5" y="12" width="13" height="2" rx="1" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {properties.length === 0 ? (
          <p className="rounded-[20px] border border-line bg-white p-8 font-sans text-sm text-muted">
            No encontramos viviendas con ese filtro. Pruebe otra búsqueda.
          </p>
        ) : (
          <section
            data-testid="hub-results"
            data-view={view}
            className={
              view === "grid"
                ? "grid gap-6 md:grid-cols-2 xl:grid-cols-3"
                : "flex flex-col gap-4"
            }
          >
            {properties.map((property, index) => {
              const distanceLabel =
                sort === "closest"
                  ? formatDistanceLabel(distanceKm(DEMO_USER_LOCATION, property.location))
                  : undefined;

              return (
                <div key={property.id} style={{ animationDelay: `${index * 80}ms` }}>
                  {view === "grid" ? (
                    <PropertyCard
                      property={property}
                      {...(distanceLabel ? { distanceLabel } : {})}
                    />
                  ) : (
                    <PropertyListRow
                      property={property}
                      {...(distanceLabel ? { distanceLabel } : {})}
                    />
                  )}
                </div>
              );
            })}
          </section>
        )}
      </div>
    </AppShell>
  );
}
