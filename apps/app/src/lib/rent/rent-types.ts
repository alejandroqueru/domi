import type { PropertyView } from "@/lib/properties/types";

export type RentLease = {
  id: string;
  role: "host" | "tenant";
  status: string;
  currency: "USDC" | "XLM";
  rentAmount: number;
  depositAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  property: PropertyView;
};

export type RentMonthSummary = {
  month: string;
  dueDate: string;
  amount: number;
  currency: "USDC" | "XLM";
  status: string;
  lateFee: number | null;
  method: string | null;
  paidAt: string | null;
  confirmedBy: string | null;
  txHash: string | null;
  decisionRequested: boolean;
  lastReceiptRejected: boolean;
  decisionSummary: string | null;
};

export type RentMonthDetail = RentMonthSummary & {
  receipt: { sha256: string; uploadedAt: string; url: string } | null;
};
