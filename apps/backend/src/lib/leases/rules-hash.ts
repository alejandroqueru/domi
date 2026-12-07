import { createHash } from "node:crypto";
import type { LateFeeRule, LeaseCurrency } from "@domi/domain";
import { canonicalJson } from "../canonical-json";

export const RULES_TEMPLATE_VERSION = "ley-7527-v1";

export type LeaseRules = {
  templateVersion: string;
  leaseId: string;
  hostWallet: string;
  tenantWallet: string;
  property: { name: string; province: string; canton: string; district: string; addressLine: string | null };
  currency: LeaseCurrency;
  rentAmount: number;
  depositAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  reviewPeriodDays: number;
  claimPeriodDays: number;
  lateFee: LateFeeRule | null;
  lateFeeGraceDays: number;
};

export function hashLeaseRules(rules: LeaseRules): string {
  return createHash("sha256").update(canonicalJson(rules)).digest("hex");
}
