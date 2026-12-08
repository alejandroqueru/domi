export type PropertyPhoto = {
  id: string;
  position: number;
  url: string;
};

export type PropertyView = {
  id: string;
  name: string;
  province: string;
  canton: string;
  district: string;
  addressLine: string | null;
  photos: PropertyPhoto[];
};

export type HostListing = {
  property: PropertyView;
  leaseId: string | null;
  status: "listed" | "occupied" | "draft";
  occupancyLabel: string;
  nextActionLabel: string;
  monthlyRentDollars: number | null;
};
