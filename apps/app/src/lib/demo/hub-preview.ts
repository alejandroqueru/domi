export const DEMO_CRC_PER_DOLLAR = 510;

export type HubPreviewProperty = {
  id: string;
  name: string;
  canton: string;
  district: string;
  coverImage: string;
  monthlyRentDollars: number;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
};

export const HUB_PREVIEW_PROPERTIES: HubPreviewProperty[] = [
  {
    id: "casa-los-laureles",
    name: "Casa Los Laureles",
    canton: "Escazú",
    district: "San Rafael",
    coverImage: "/figma/hub/casa-los-laureles.png",
    monthlyRentDollars: 1850,
    bedrooms: 3,
    bathrooms: 2.5,
    areaSqm: 245,
  },
  {
    id: "villa-tamarindo-palms",
    name: "Villa Tamarindo Palms",
    canton: "Santa Cruz",
    district: "Tamarindo",
    coverImage: "/figma/hub/villa-tamarindo.png",
    monthlyRentDollars: 2200,
    bedrooms: 3,
    bathrooms: 2,
    areaSqm: 190,
  },
  {
    id: "condo-monte-heredia",
    name: "Condo Monte Heredia",
    canton: "Flores",
    district: "San Joaquín",
    coverImage: "/figma/hub/condo-monte-heredia.png",
    monthlyRentDollars: 950,
    bedrooms: 2,
    bathrooms: 2,
    areaSqm: 95,
  },
];
