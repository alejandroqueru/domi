import Image from "next/image";
import Link from "next/link";
import type { DemoProperty } from "@/lib/demo/properties";
import { dollarsToColones } from "@/lib/demo/properties";
import { formatColones, formatDollars } from "@/lib/money/format";

type PropertyCardProps = {
  property: DemoProperty;
  distanceLabel?: string;
};

export function PropertyCard({ property, distanceLabel }: PropertyCardProps) {
  return (
    <article className="animate-rise flex h-full flex-col gap-3 rounded-[20px] border border-line bg-white p-[15px] transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(10,51,36,0.08)]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
        <Image
          src={property.coverImage}
          alt={property.name}
          fill
          className="object-cover transition-transform duration-500 hover:scale-[1.03]"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <span className="absolute left-3 top-3 rounded-full bg-[#88d498] px-2.5 py-1 font-sans text-[11px] font-semibold tracking-[0.3px] text-forest">
          Protegido por Domi
        </span>
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold text-forest">{property.name}</h2>
        <p className="font-sans text-xs tracking-[0.1px] text-muted">
          {property.district}, {property.canton}
        </p>
        {distanceLabel ? (
          <p className="mt-1 font-mono text-[11px] text-signature">{distanceLabel}</p>
        ) : null}
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <p className="font-sans text-sm font-semibold tracking-[0.1px] text-forest">
          {formatDollars(property.monthlyRentDollars)} / mes
        </p>
        <p className="font-mono text-[11px] text-muted">{formatColones(dollarsToColones(property.monthlyRentDollars))}</p>
      </div>

      <p className="font-sans text-xs tracking-[0.1px] text-muted">{property.highlights.join(" · ")}</p>

      <Link
        href={`/hub/${property.id}`}
        className="btn mt-auto h-auto min-h-0 w-full rounded-full border-none bg-forest py-3.5 font-sans text-xs font-semibold tracking-[0.25px] text-white hover:bg-signature"
      >
        Ver y reservar
      </Link>
    </article>
  );
}
