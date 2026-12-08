import type { ClaimView } from "@/lib/claims/claim-types";
import type { SettlementView } from "@/lib/settlement/settlement-types";

export type MediationClaimSummary = {
  id: string;
  leaseId: string;
  type: string;
  status: string;
  openedAt: string;
};

export type MediationClaimDetail = {
  claim: ClaimView;
  lease: {
    id: string;
    status: string;
    depositAmount: number;
    currency: "USDC" | "XLM";
  };
  inventory: { entry: number; annexes: number };
};

export type MediationRentSummary = {
  leaseId: string;
  month: string;
  amount: number;
  paidAt: string | null;
  requestedAt: string | null;
};

export type MediationSettlementSummary = SettlementView & {
  leaseId: string;
  requestedAt: string | null;
};
