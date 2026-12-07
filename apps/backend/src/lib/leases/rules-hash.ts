import { createHash } from "node:crypto";
import type { LateFeeRule, LeaseCurrency } from "@domi/domain";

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

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

function canonicalJson(value: Json): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }

  if (value !== null && typeof value === "object") {
    const entries = Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key] ?? null)}`);

    return `{${entries.join(",")}}`;
  }

  return JSON.stringify(value);
}

export function hashLeaseRules(rules: LeaseRules): string {
  return createHash("sha256").update(canonicalJson(rules)).digest("hex");
}
