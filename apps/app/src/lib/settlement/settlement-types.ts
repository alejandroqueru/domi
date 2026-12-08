import type { PropertyView } from "@/lib/properties/types";

export type SettlementLease = {
  id: string;
  role: "host" | "tenant";
  status: string;
  currency: "USDC" | "XLM";
  rentAmount: number;
  depositAmount: number;
  endDate: string;
  claimPeriodDays: number;
  property: PropertyView;
};

export type SettlementView = {
  toTenant: number;
  toLandlord: number;
  xdr: string;
  expiresAt: string;
  tenantSigned: boolean;
  landlordSigned: boolean;
  mediationRequested: boolean;
  released: boolean;
};

export type ClosingView =
  | { kind: "refund"; leaseStatus: string | null; settlement: null }
  | { kind: "split"; leaseStatus: string | null; settlement: SettlementView };
