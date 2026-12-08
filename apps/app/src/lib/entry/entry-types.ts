import type { PropertyView } from "@/lib/properties/types";

export type EntryLease = {
  id: string;
  role: "host" | "tenant";
  status: string;
  currency: "USDC" | "XLM";
  rentAmount: number;
  depositAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  reviewPeriodDays: number;
  chainAgreedAt: string | null;
  property: PropertyView;
};

export type InventoryItemView = {
  id: string;
  space: string;
  note: string | null;
  sha256: string;
  uploadedAt: string;
  url: string;
};

export type InventoryView = {
  entry: InventoryItemView[];
  annexes: InventoryItemView[];
  reviewDeadline: string | null;
};

export type DeliveryClaimView = {
  id: string;
  description: string;
  status: string;
  evidence: Array<{ url: string; sha256: string }>;
  openedAt: string;
};
