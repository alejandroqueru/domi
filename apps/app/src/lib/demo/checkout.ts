import { dollarsToColones, type DemoProperty } from "@/lib/demo/properties";

export type CheckoutTotals = {
  firstMonthDollars: number;
  depositDollars: number;
  totalDollars: number;
  totalColones: number;
};

export function checkoutTotalsFor(property: DemoProperty): CheckoutTotals {
  const firstMonthDollars = property.monthlyRentDollars;
  const depositDollars = property.depositDollars;
  const totalDollars = firstMonthDollars + depositDollars;

  return {
    firstMonthDollars,
    depositDollars,
    totalDollars,
    totalColones: dollarsToColones(totalDollars),
  };
}

export function demoLeaseText(property: DemoProperty): string {
  return [
    `Contrato de alquiler — ${property.name}`,
    `${property.district}, ${property.canton}, ${property.province}`,
    `Anfitrión: ${property.hostName}`,
    `Plazo: ${property.leaseYears} años.`,
    `Renta mensual: ${property.monthlyRentDollars} dólares digitales.`,
    `Depósito de garantía: ${property.depositDollars} dólares digitales, protegido por Domi.`,
    "El depósito solo se mueve con acuerdo de las partes, evidencia válida o las reglas que ambas aceptaron.",
    "Este texto es una demo para revisar pantallas. Más adelante se conectará al flujo real de firma.",
  ].join("\n\n");
}
