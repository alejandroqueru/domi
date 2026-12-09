import { openStreetMapEmbedUrl, openStreetMapLink, type DemoLocation } from "@/lib/demo/properties";

type PropertyLocationProps = {
  location: DemoLocation;
};

export function PropertyLocation({ location }: PropertyLocationProps) {
  return (
    <section className="rounded-[20px] border border-line bg-white p-5">
      <h2 className="font-display text-lg font-semibold text-forest">Ubicación y cercanías</h2>
      <p className="mt-2 font-sans text-sm leading-6 text-muted">{location.address}</p>

      <div className="relative mt-4 h-64 overflow-hidden rounded-[18px] border border-line bg-mist">
        <iframe
          title="Mapa de la vivienda"
          src={openStreetMapEmbedUrl(location)}
          className="absolute inset-x-0 top-0 h-[calc(100%+40px)] w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <p className="mt-2 font-mono text-[11px] text-muted">© OpenStreetMap</p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap gap-2">
          {location.nearby.map((place) => (
            <li
              key={place}
              className="rounded-full border border-line bg-mist px-3 py-1.5 font-sans text-xs font-semibold text-forest"
            >
              Cerca de {place}
            </li>
          ))}
        </ul>
        <a
          href={openStreetMapLink(location)}
          target="_blank"
          rel="noreferrer"
          className="font-sans text-xs font-semibold text-signature hover:underline"
        >
          Abrir mapa completo
        </a>
      </div>
    </section>
  );
}
