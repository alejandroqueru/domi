import type { DomiClient } from "@domi/backend/client";
import { minorUnitsToDollars } from "@/lib/money/units";
import type { HostListing, PropertyView } from "@/lib/properties/types";

type LeaseSummary = {
  id: string;
  status: string;
  propertyName: string;
  rentAmount: number;
};

function listingFromProperty(property: PropertyView, hostLeases: LeaseSummary[]): HostListing {
  const lease = hostLeases.find((entry) => entry.propertyName === property.name);

  if (!lease) {
    return {
      property,
      leaseId: null,
      status: "draft",
      occupancyLabel: "Sin alquiler todavía",
      nextActionLabel: "Crear alquiler",
      monthlyRentDollars: null,
    };
  }

  if (lease.status === "depositado") {
    return {
      property,
      leaseId: lease.id,
      status: "occupied",
      occupancyLabel: "Pendiente de ingreso",
      nextActionLabel: "Registrar ingreso",
      monthlyRentDollars: minorUnitsToDollars(lease.rentAmount),
    };
  }

  if (lease.status === "activo" || lease.status === "en_revision_entrada") {
    return {
      property,
      leaseId: lease.id,
      status: "occupied",
      occupancyLabel: "Con inquilino",
      nextActionLabel:
        lease.status === "en_revision_entrada" ? "Ver ingreso" : "Ver alquiler mensual",
      monthlyRentDollars: minorUnitsToDollars(lease.rentAmount),
    };
  }

  if (lease.status === "aceptado") {
    return {
      property,
      leaseId: lease.id,
      status: "listed",
      occupancyLabel: "Formalización en curso",
      nextActionLabel: "Continuar formalización",
      monthlyRentDollars: minorUnitsToDollars(lease.rentAmount),
    };
  }

  return {
    property,
    leaseId: lease.id,
    status: "listed",
    occupancyLabel: "Lista para invitar",
    nextActionLabel: "Invitar inquilino",
    monthlyRentDollars: minorUnitsToDollars(lease.rentAmount),
  };
}

export async function loadHostListings(api: DomiClient): Promise<HostListing[] | "unauthorized"> {
  const propertiesResponse = await api.properties.$get();

  if (propertiesResponse.status === 401) {
    return "unauthorized";
  }

  if (!propertiesResponse.ok) {
    throw new Error("properties_unavailable");
  }

  const properties = (await propertiesResponse.json()) as PropertyView[];
  const leasesResponse = await api.leases.$get();

  if (leasesResponse.status === 401) {
    return "unauthorized";
  }

  const hostLeases = leasesResponse.ok
    ? (((await leasesResponse.json()) as { asHost: LeaseSummary[] }).asHost ?? [])
    : [];

  return properties.map((property) => listingFromProperty(property, hostLeases));
}
