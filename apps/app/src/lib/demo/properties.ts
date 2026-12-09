export const DEMO_CRC_PER_DOLLAR = 510;

export type PropertyCategory = "all" | "house" | "apartment" | "beach";

export type AmenityIcon =
  | "security"
  | "elevator"
  | "gym"
  | "pool"
  | "social"
  | "parking"
  | "furnished"
  | "internet"
  | "garden"
  | "ac"
  | "pet"
  | "laundry"
  | "view"
  | "kitchen"
  | "closet";

export type DemoAmenity = {
  label: string;
  icon: AmenityIcon;
};

export type DemoDetail = {
  label: string;
  value: string;
};

export type DemoLocation = {
  address: string;
  lat: number;
  lng: number;
  nearby: string[];
};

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
  amenities: DemoAmenity[];
  additionalDetails: DemoDetail[];
  description: string;
  location: DemoLocation;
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
      { label: "Seguridad 24 horas", icon: "security" },
      { label: "Cocina equipada", icon: "kitchen" },
      { label: "Amueblada", icon: "furnished" },
      { label: "Terraza con jardín", icon: "garden" },
      { label: "Internet fibra", icon: "internet" },
      { label: "Cuarto de pila", icon: "laundry" },
      { label: "Parqueo techado", icon: "parking" },
      { label: "Walk-in closet", icon: "closet" },
      { label: "Aire acondicionado", icon: "ac" },
      { label: "Área social", icon: "social" },
      { label: "Área para mascotas", icon: "pet" },
      { label: "Vista a las montañas", icon: "view" },
    ],
    additionalDetails: [
      { label: "Disponible desde", value: "1 de abril de 2027" },
      { label: "Amueblado", value: "Sí" },
      { label: "Espacio exterior", value: "Jardín y terraza" },
      { label: "Parqueos", value: "2" },
      { label: "Mascotas", value: "Con acuerdo" },
      { label: "Plazo del alquiler", value: "3 años" },
    ],
    description:
      "Casa amplia en San Rafael de Escazú, con buena luz natural, jardín privado y espacios claros para vivir o trabajar desde casa. Ideal si busca tranquilidad cerca de servicios, Multiplaza Escazú y el Hospital CIMA.",
    location: {
      address: "Los Laureles, San Rafael de Escazú, San José, Costa Rica",
      lat: 9.9305,
      lng: -84.1402,
      nearby: ["Multiplaza Escazú", "Hospital CIMA", "Avenida Escazú", "Plaza Tempo", "Ruta 27"],
    },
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
    amenities: [
      { label: "Piscina privada", icon: "pool" },
      { label: "Acepta mascotas", icon: "pet" },
      { label: "Aire acondicionado", icon: "ac" },
      { label: "Terraza", icon: "garden" },
      { label: "Parqueo techado", icon: "parking" },
      { label: "Cocina equipada", icon: "kitchen" },
      { label: "Internet fibra", icon: "internet" },
      { label: "Seguridad", icon: "security" },
    ],
    additionalDetails: [
      { label: "Disponible desde", value: "15 de mayo de 2027" },
      { label: "Amueblado", value: "Sí" },
      { label: "Espacio exterior", value: "Piscina y terraza" },
      { label: "Parqueos", value: "2" },
      { label: "Mascotas", value: "Sí" },
      { label: "Plazo del alquiler", value: "3 años" },
    ],
    description:
      "Villa cerca de la playa en Tamarindo, con piscina y ambiente fresco para quedarse a largo plazo sin perder la cercanía al mar, comercios y servicios para residentes.",
    location: {
      address: "Tamarindo, Santa Cruz, Guanacaste, Costa Rica",
      lat: 10.2993,
      lng: -85.8371,
      nearby: ["Playa Tamarindo", "Pueblo de Tamarindo", "Supermercados locales", "Restaurantes"],
    },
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
    amenities: [
      { label: "Vista a la montaña", icon: "view" },
      { label: "Seguridad 24/7", icon: "security" },
      { label: "Área social", icon: "social" },
      { label: "Parqueo", icon: "parking" },
      { label: "Cocina integral", icon: "kitchen" },
      { label: "Elevador", icon: "elevator" },
      { label: "Gimnasio", icon: "gym" },
      { label: "Internet fibra", icon: "internet" },
    ],
    additionalDetails: [
      { label: "Disponible desde", value: "De inmediato" },
      { label: "Amueblado", value: "Parcial" },
      { label: "Piso", value: "4" },
      { label: "Parqueos", value: "1" },
      { label: "Mascotas", value: "No" },
      { label: "Plazo del alquiler", value: "3 años" },
    ],
    description:
      "Apartamento moderno en condominio con vista a la montaña, pensado para quien busca comodidad y acceso rápido al Valle Central.",
    location: {
      address: "San Joaquín de Flores, Heredia, Costa Rica",
      lat: 9.9982,
      lng: -84.1551,
      nearby: ["Heredia centro", "Universidad Nacional", "Centros comerciales", "Rutas a San José"],
    },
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

export type PropertySort = "relevance" | "price_asc" | "price_desc" | "closest";

export type GeoPoint = {
  lat: number;
  lng: number;
};

export const DEMO_USER_LOCATION: GeoPoint = {
  lat: 9.9281,
  lng: -84.0907,
};

const EARTH_RADIUS_KM = 6371;

export function distanceKm(from: GeoPoint, to: GeoPoint): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latDelta = toRadians(to.lat - from.lat);
  const lngDelta = toRadians(to.lng - from.lng);
  const fromLat = toRadians(from.lat);
  const toLat = toRadians(to.lat);

  const haversine =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(fromLat) * Math.cos(toLat) * Math.sin(lngDelta / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(haversine));
}

export function sortDemoProperties(
  properties: DemoProperty[],
  sort: PropertySort,
  userLocation: GeoPoint,
): DemoProperty[] {
  const sorted = [...properties];

  if (sort === "price_asc") {
    return sorted.sort((left, right) => left.monthlyRentDollars - right.monthlyRentDollars);
  }

  if (sort === "price_desc") {
    return sorted.sort((left, right) => right.monthlyRentDollars - left.monthlyRentDollars);
  }

  if (sort === "closest") {
    return sorted.sort(
      (left, right) =>
        distanceKm(userLocation, left.location) - distanceKm(userLocation, right.location),
    );
  }

  return sorted;
}

export function openStreetMapEmbedUrl(location: DemoLocation): string {
  const delta = 0.02;
  const left = location.lng - delta;
  const right = location.lng + delta;
  const top = location.lat + delta;
  const bottom = location.lat - delta;

  return `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${location.lat}%2C${location.lng}`;
}

export function openStreetMapLink(location: DemoLocation): string {
  return `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=15/${location.lat}/${location.lng}`;
}
