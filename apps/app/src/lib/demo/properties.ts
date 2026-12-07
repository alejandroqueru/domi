export const DEMO_CRC_PER_DOLLAR = 510;

export type PropertyCategory = "all" | "house" | "apartment" | "beach";

export type DemoProperty = {
  id: string;
  name: string;
  category: Exclude<PropertyCategory, "all">;
  canton: string;
  province: string;
  district: string;
  coverImage: string;
  gallery: string[];
  monthlyRentDollars: number;
  depositDollars: number;
  areaSqm: number;
  bedrooms: number;
  bathrooms: number;
  parkingSpots: number;
  leaseYears: number;
  highlights: string[];
  amenities: string[];
  description: string;
  neighborhood: string;
  moveInLabel: string;
  hostName: string;
  hostHomesCount: number;
  hostAvatar: string;
};

const PROPERTIES: DemoProperty[] = [
  {
    id: "casa-los-laureles",
    name: "Casa Los Laureles",
    category: "house",
    canton: "Escazú",
    province: "San José",
    district: "San Rafael",
    coverImage: "/figma/hub/casa-los-laureles.png",
    gallery: [
      "/figma/property/casa-los-laureles-hero.png",
      "/figma/hub/casa-los-laureles.png",
      "/figma/hub/villa-tamarindo.png",
    ],
    monthlyRentDollars: 1850,
    depositDollars: 1850,
    areaSqm: 245,
    bedrooms: 3,
    bathrooms: 2.5,
    parkingSpots: 2,
    leaseYears: 3,
    highlights: ["245 m²", "3 habitaciones", "2.5 baños", "2 parqueos"],
    amenities: [
      "Cocina equipada",
      "Terraza con jardín",
      "Cuarto de pila",
      "Internet fibra",
      "Portón eléctrico",
      "Amueblada",
    ],
    description:
      "Casa amplia en San Rafael de Escazú, con buena luz natural, jardín privado y espacios claros para vivir o trabajar desde casa. Ideal si busca tranquilidad cerca de servicios.",
    neighborhood:
      "A pocos minutos de supermercados, colegios y el centro de Escazú. Zona residencial con acceso fácil a la Autopista Próspero Fernández.",
    moveInLabel: "Disponible desde el 1 de abril",
    hostName: "Camila Rojas",
    hostHomesCount: 4,
    hostAvatar: "/figma/hub/mateo.jpg",
  },
  {
    id: "villa-tamarindo-palms",
    name: "Villa Tamarindo Palms",
    category: "beach",
    canton: "Santa Cruz",
    province: "Guanacaste",
    district: "Tamarindo",
    coverImage: "/figma/hub/villa-tamarindo.png",
    gallery: ["/figma/hub/villa-tamarindo.png", "/figma/hub/casa-los-laureles.png"],
    monthlyRentDollars: 2200,
    depositDollars: 2200,
    areaSqm: 190,
    bedrooms: 3,
    bathrooms: 2,
    parkingSpots: 2,
    leaseYears: 3,
    highlights: ["190 m²", "3 habitaciones", "Piscina", "Acepta mascotas"],
    amenities: ["Piscina privada", "Acepta mascotas", "Aire acondicionado", "Terraza", "Parqueo techado"],
    description:
      "Villa cerca de la playa en Tamarindo, con piscina y ambiente fresco para quedarse a largo plazo sin perder la cercanía al mar.",
    neighborhood: "A corta distancia de la playa, comercios locales y servicios para residentes.",
    moveInLabel: "Disponible desde el 15 de mayo",
    hostName: "Andrés Solís",
    hostHomesCount: 2,
    hostAvatar: "/figma/hub/mateo.jpg",
  },
  {
    id: "condo-monte-heredia",
    name: "Condo Monte Heredia",
    category: "apartment",
    canton: "Flores",
    province: "Heredia",
    district: "San Joaquín",
    coverImage: "/figma/hub/condo-monte-heredia.png",
    gallery: ["/figma/hub/condo-monte-heredia.png", "/figma/hub/casa-los-laureles.png"],
    monthlyRentDollars: 950,
    depositDollars: 950,
    areaSqm: 115,
    bedrooms: 2,
    bathrooms: 2,
    parkingSpots: 1,
    leaseYears: 3,
    highlights: ["115 m²", "2 habitaciones", "2 baños", "Vista a la montaña"],
    amenities: ["Vista a la montaña", "Seguridad 24/7", "Área social", "Parqueo", "Cocina integral"],
    description:
      "Apartamento moderno en condominio con vista a la montaña, pensado para quien busca comodidad y acceso rápido al Valle Central.",
    neighborhood: "San Joaquín de Flores, con buen acceso a Heredia centro y rutas hacia San José.",
    moveInLabel: "Disponible de inmediato",
    hostName: "Laura Méndez",
    hostHomesCount: 3,
    hostAvatar: "/figma/hub/mateo.jpg",
  },
];

export function listDemoProperties(): DemoProperty[] {
  return PROPERTIES;
}

export function findDemoProperty(id: string): DemoProperty | undefined {
  return PROPERTIES.find((property) => property.id === id);
}

function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function filterDemoProperties(input: {
  category: PropertyCategory;
  query: string;
}): DemoProperty[] {
  const query = normalizeSearchText(input.query);

  return PROPERTIES.filter((property) => {
    const matchesCategory = input.category === "all" || property.category === input.category;

    if (!matchesCategory) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = normalizeSearchText(
      [property.name, property.canton, property.province, property.district, ...property.highlights].join(" "),
    );

    return haystack.includes(query);
  });
}

export function dollarsToColones(dollars: number): number {
  return dollars * DEMO_CRC_PER_DOLLAR;
}
