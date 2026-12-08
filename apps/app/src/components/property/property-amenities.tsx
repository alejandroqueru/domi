"use client";

import { useState } from "react";
import { AmenityIconMark } from "@/components/property/amenity-icon";
import type { DemoAmenity } from "@/lib/demo/properties";

const VISIBLE_COUNT = 6;

type PropertyAmenitiesProps = {
  amenities: DemoAmenity[];
};

export function PropertyAmenities({ amenities }: PropertyAmenitiesProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? amenities : amenities.slice(0, VISIBLE_COUNT);
  const canExpand = amenities.length > VISIBLE_COUNT;

  return (
    <section className="rounded-[20px] border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold text-forest">Comodidades y servicios</h2>
        <span className="font-mono text-[11px] text-muted">{amenities.length} en total</span>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {visible.map((amenity) => (
          <li
            key={amenity.label}
            className="flex items-center gap-3 rounded-2xl border border-line bg-mist/70 px-3 py-3 transition-colors hover:bg-mist"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white border border-line">
              <AmenityIconMark icon={amenity.icon} />
            </span>
            <span className="font-sans text-sm font-semibold text-forest">{amenity.label}</span>
          </li>
        ))}
      </ul>

      {canExpand ? (
        <button
          type="button"
          className="btn mt-4 h-auto min-h-0 rounded-full border border-line bg-white px-4 py-2 font-sans text-xs font-semibold text-forest hover:bg-mist"
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? "Ver menos" : "Ver más comodidades"}
        </button>
      ) : null}
    </section>
  );
}
