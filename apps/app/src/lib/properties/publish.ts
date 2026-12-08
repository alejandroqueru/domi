import { api } from "@/lib/api";
import type { AddPropertyDraft } from "@/components/host/add-property-screen";
import { dollarsToMinorUnits } from "@/lib/money/units";

function isoDateUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function defaultLeaseWindow(now: Date): { startDate: string; endDate: string } {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const end = new Date(Date.UTC(now.getUTCFullYear() + 1, now.getUTCMonth(), now.getUTCDate()));

  return { startDate: isoDateUtc(start), endDate: isoDateUtc(end) };
}

export async function publishPropertyDraft(
  draft: AddPropertyDraft,
  now: Date = new Date(),
): Promise<{ propertyId: string; leaseId: string }> {
  const propertyResponse = await api.properties.$post({
    json: {
      name: draft.name,
      province: draft.province,
      canton: draft.canton,
      district: draft.district,
      addressLine: null,
    },
  });

  if (propertyResponse.status === 401) {
    throw new Error("unauthorized");
  }

  if (!propertyResponse.ok) {
    const body = await propertyResponse.json();
    throw new Error("error" in body ? String(body.error) : "property_create_failed");
  }

  const property = await propertyResponse.json();
  const window = defaultLeaseWindow(now);

  const leaseResponse = await api.leases.$post({
    json: {
      propertyId: property.id,
      currency: "USDC",
      rentAmount: dollarsToMinorUnits(draft.monthlyRentDollars),
      depositAmount: dollarsToMinorUnits(draft.depositDollars),
      paymentDay: 5,
      startDate: window.startDate,
      endDate: window.endDate,
    },
  });

  if (leaseResponse.status === 401) {
    throw new Error("unauthorized");
  }

  if (!leaseResponse.ok) {
    const body = await leaseResponse.json();
    throw new Error("error" in body ? String(body.error) : "lease_create_failed");
  }

  const lease = await leaseResponse.json();

  return { propertyId: property.id, leaseId: lease.id };
}
