import type { LateFeeRule, LeaseCurrency } from "@domi/domain";
import type { LateFee, LeaseTerms } from "@domi/lease-client";

export type ChainLease = {
  hostWallet: string;
  tenantWallet: string | null;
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
  rulesHash: string | null;
};

const CHAIN_CURRENCIES = { USDC: "Usdc", XLM: "Xlm" } as const;

function yearMonth(isoDate: string): number {
  const [year, month] = isoDate.split("-").map(Number);

  if (year === undefined || month === undefined) {
    throw new Error(`Invalid date ${isoDate}`);
  }

  return year * 100 + month;
}

function chainLateFee(rule: LateFeeRule | null): LateFee {
  if (!rule) {
    return { tag: "None", values: undefined };
  }

  return rule.kind === "fixed"
    ? { tag: "Fixed", values: [BigInt(rule.amount)] }
    : { tag: "Percent", values: [rule.basisPoints] };
}

export function chainLeaseTerms(lease: ChainLease): LeaseTerms {
  if (!lease.tenantWallet) {
    throw new Error("The lease has no tenant yet");
  }

  if (!lease.rulesHash) {
    throw new Error("The tenant has not accepted the rules yet");
  }

  return {
    landlord: lease.hostWallet,
    tenant: lease.tenantWallet,
    currency: { tag: CHAIN_CURRENCIES[lease.currency], values: undefined },
    rent: BigInt(lease.rentAmount),
    deposit: BigInt(lease.depositAmount),
    payment_day: lease.paymentDay,
    first_month: yearMonth(lease.startDate),
    last_month: yearMonth(lease.endDate),
    review_days: lease.reviewPeriodDays,
    claim_days: lease.claimPeriodDays,
    late_fee: chainLateFee(lease.lateFee),
    grace_days: lease.lateFeeGraceDays,
    rules_hash: Buffer.from(lease.rulesHash, "hex"),
  };
}

export function leaseIdBytes(leaseId: string): Buffer {
  return Buffer.from(leaseId.replaceAll("-", ""), "hex");
}
