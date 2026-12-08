import Image from "next/image";
import Link from "next/link";
import type { DemoProperty } from "@/lib/demo/properties";
import { dollarsToColones } from "@/lib/demo/properties";
import { formatColones, formatDollars } from "@/lib/money/format";

type PropertyListRowProps = {
  property: DemoProperty;
  distanceLabel?: string;
};

export function PropertyListRow({ property, distanceLabel }: PropertyListRowProps) {
  return (
    <article className="animate-rise flex flex-col gap-4 rounded-[20px] border border-line bg-white p-4 transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(10,51,36,0.08)] sm:flex-row sm:items-stretch">
      <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl sm:h-auto sm:w-56">
        <Image
          src={property.coverImage}
          alt={property.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, 224px"
        />
        <span className="absolute left-3 top-3 rounded-full bg-[#88d498] px-2.5 py-1 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest">
          Protegido por Domi
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-forest">{property.name}</h2>
            <p className="font-sans text-xs tracking-[0.1px] text-muted">
              {property.district}, {property.canton} · {property.province}
            </p>
            {distanceLabel ? (
              <p className="mt-1 font-mono text-[11px] text-signature">{distanceLabel}</p>
            ) : null}
          </div>
          <div className="text-right">
            <p className="font-sans text-sm font-semibold text-forest">
              {formatDollars(property.monthlyRentDollars)} / mes
            </p>
            <p className="font-mono text-[11px] text-muted">
              {formatColones(dollarsToColones(property.monthlyRentDollars))}
            </p>
          </div>
        </div>

        <p className="font-sans text-xs tracking-[0.1px] text-muted">{property.highlights.join(" · ")}</p>

        <ul className="flex flex-wrap gap-2">
          {property.amenities.slice(0, 4).map((amenity) => (
            <li
              key={amenity.label}
              className="rounded-full border border-line bg-mist px-2.5 py-1 font-sans text-[11px] font-semibold text-forest"
            >
              {amenity.label}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <p className="font-sans text-xs text-muted">{property.moveInLabel}</p>
          <Link
            href={`/hub/${property.id}`}
            className="btn h-auto min-h-0 rounded-full border-none bg-forest px-5 py-2.5 font-sans text-xs font-semibold tracking-[0.25px] text-white hover:bg-signature"
          >
            Ver y reservar
          </Link>
        </div>
      </div>
    </article>
  );
}
