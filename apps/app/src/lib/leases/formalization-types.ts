import type { PropertyView } from "@/lib/properties/types";

export type FormalizationLease = {
  id: string;
  role: "host" | "tenant";
  status: string;
  currency: "USDC" | "XLM";
  rentAmount: number;
  depositAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  rulesHash: string | null;
  rulesAcceptedAt: string | null;
  chainProposedAt: string | null;
  chainAgreedAt: string | null;
  hostWallet: string;
  tenantWallet: string | null;
  property: PropertyView;
};

export type FormalizationPhase =
  | "rules"
  | "waiting_rules"
  | "propose"
  | "waiting_proposal"
  | "sign"
  | "waiting_signature"
  | "agreed";

export type FormalizationStepId = "rules" | "proposal" | "acceptance" | "deposit";

export type FormalizationStepState = "complete" | "current" | "pending" | "blocked";
