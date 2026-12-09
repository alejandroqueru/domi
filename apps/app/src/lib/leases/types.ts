import type { PropertyView } from "@/lib/properties/types";

export type LeaseSummary = {
  id: string;
  status: string;
  propertyName: string;
  currency: "USDC" | "XLM";
  rentAmount: number;
  startDate: string;
  endDate: string;
};

export type LeaseView = {
  id: string;
  role: "host" | "tenant";
  status: string;
  currency: "USDC" | "XLM";
  rentAmount: number;
  depositAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  rulesAcceptedAt?: string | null;
  chainProposedAt?: string | null;
  chainAgreedAt?: string | null;
  property: PropertyView;
};

export type RentMonthView = {
  month: string;
  dueDate: string;
  amount: number;
  status: string;
  lateFee: number | null;
  paidAt?: string | null;
  txHash?: string | null;
};

export type TenantHomeClaim = {
  id: string;
  type: string;
  status: string;
  amount: number;
};

export type TenantLedgerEntry = {
  id: string;
  dateLabel: string;
  concept: string;
  reference: string;
  amountDollars: number;
  isDeduction: boolean;
};

export type TenantHomeView = {
  lease: LeaseView;
  nextRent: RentMonthView | null;
  rentPreview: RentMonthView[];
  ledger: TenantLedgerEntry[];
  pendingClaims: TenantHomeClaim[];
};
