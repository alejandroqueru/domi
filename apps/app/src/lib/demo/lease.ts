import { findDemoProperty, type DemoProperty } from "@/lib/demo/properties";

export type DemoActivityKind = "rent_paid" | "deposit_held" | "wallet_funded" | "repair" | "move_out";

export type DemoActivity = {
  id: string;
  kind: DemoActivityKind;
  title: string;
  detail: string;
  amountDollars?: number;
};

export type DemoRepair = {
  id: string;
  title: string;
  status: "open" | "in_review" | "resolved";
  amountDollars: number;
  openedLabel: string;
};

export type DemoLeaseHome = {
  property: DemoProperty;
  nextRentDueLabel: string;
  nextRentDollars: number;
  depositProtectedDollars: number;
  walletAvailableDollars: number;
  activities: DemoActivity[];
  repairs: DemoRepair[];
  leaseStartLabel: string;
  leaseEndLabel: string;
  paymentDay: number;
};

export type DemoHostListing = {
  property: DemoProperty;
  status: "listed" | "occupied" | "draft";
  occupancyLabel: string;
  nextActionLabel: string;
};

const ACTIVE_PROPERTY_ID = "casa-los-laureles";

export function demoActiveLease(): DemoLeaseHome | null {
  const property = findDemoProperty(ACTIVE_PROPERTY_ID);

  if (!property) {
    return null;
  }

  return {
    property,
    nextRentDueLabel: "Vence el 5 de mayo",
    nextRentDollars: property.monthlyRentDollars,
    depositProtectedDollars: property.depositDollars,
    walletAvailableDollars: 4200,
    leaseStartLabel: "5 feb 2026",
    leaseEndLabel: "4 feb 2029",
    paymentDay: 5,
    activities: [
      {
        id: "act-rent-apr",
        kind: "rent_paid",
        title: "Renta de abril pagada",
        detail: "1 abr · a tiempo",
        amountDollars: property.monthlyRentDollars,
      },
      {
        id: "act-deposit",
        kind: "deposit_held",
        title: "Depósito protegido por Domi",
        detail: "5 feb · retenido",
        amountDollars: property.depositDollars,
      },
      {
        id: "act-fund",
        kind: "wallet_funded",
        title: "Saldo cargado",
        detail: "4 feb · tarjeta",
        amountDollars: 5000,
      },
    ],
    repairs: [
      {
        id: "repair-water",
        title: "Fuga en el baño principal",
        status: "in_review",
        amountDollars: 180,
        openedLabel: "Hace 2 días",
      },
    ],
  };
}

export function demoHostListings(): DemoHostListing[] {
  const occupied = findDemoProperty("casa-los-laureles");
  const listed = findDemoProperty("villa-tamarindo");
  const draft = findDemoProperty("condo-monte-heredia");

  return [occupied, listed, draft]
    .filter((property): property is DemoProperty => property !== undefined)
    .map((property, index) => {
      if (index === 0) {
        return {
          property,
          status: "occupied" as const,
          occupancyLabel: "Alquilada · Mateo Vargas",
          nextActionLabel: "Ver depósito Domi",
        };
      }

      if (index === 1) {
        return {
          property,
          status: "listed" as const,
          occupancyLabel: "Publicada · sin inquilino",
          nextActionLabel: "Invitar inquilino",
        };
      }

      return {
        property,
        status: "draft" as const,
        occupancyLabel: "Borrador",
        nextActionLabel: "Completar publicación",
      };
    });
}

export function demoMoveOutProposal(property: DemoProperty) {
  return {
    depositDollars: property.depositDollars,
    proposedDeductionDollars: 220,
    tenantRefundDollars: property.depositDollars - 220,
    items: [
      {
        id: "paint",
        label: "Retoque de pintura en sala",
        amountDollars: 120,
        evidenceLabel: "2 fotos · cotización",
      },
      {
        id: "lock",
        label: "Cambio de cerradura de entrada",
        amountDollars: 100,
        evidenceLabel: "1 factura",
      },
    ],
  };
}
