import type { PropertyView } from "@/lib/properties/types";

export type ClaimLease = {
  id: string;
  role: "host" | "tenant";
  status: string;
  currency: "USDC" | "XLM";
  rentAmount: number;
  depositAmount: number;
  property: PropertyView;
};

export type ClaimEvidence = {
  sha256: string;
  isInvoice: boolean;
  uploadedAt: string;
  url: string;
};

export type ClaimView = {
  id: string;
  leaseId: string;
  type: string;
  status: string;
  amount: number;
  description: string | null;
  resolution: string | null;
  decidedFor: string | null;
  rentMonth: string | null;
  citedInventoryItemId: string | null;
  decisionSummary: string | null;
  openedAt: string;
  respondedAt: string | null;
  resolvedAt: string | null;
  openedByRole?: "host" | "tenant";
  evidence: ClaimEvidence[];
};
