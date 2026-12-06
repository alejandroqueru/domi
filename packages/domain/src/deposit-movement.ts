import { isNonNegativeAmount, sum } from "./amounts";
import { type Check, failed, passed } from "./check";
import { hasPassed } from "./deadlines";

const SPLIT_THRESHOLD = 2;

export type SplitSigner = "tenant" | "landlord" | "mediation" | "worker" | "admin" | "sponsor";

const SIGNER_WEIGHTS: Record<SplitSigner, number> = {
  mediation: 2,
  tenant: 1,
  landlord: 1,
  worker: 0,
  admin: 0,
  sponsor: 0,
};

export type AutoRefundState = { claimDeadline: Date; openClaims: number; acceptedDiscounts: readonly number[] };

export type MediationRequest = {
  requestedBy: "tenant" | "landlord" | null;
  evidenceHashes: readonly string[];
  reasonHash: string;
};

export type MediationSplit = {
  request: MediationRequest;
  distributions: readonly { address: string; amount: number }[];
  balance: number;
  parties: { tenant: string; landlord: string };
};

export type MediationSplitRejection =
  | "no_party_request"
  | "no_evidence"
  | "no_reason"
  | "invalid_amount"
  | "outside_parties"
  | "not_full_balance";

export type PlatformKeys = { mediation: string; worker: string; admin: string; sponsor: string };

export function canAutoRefund(
  state: AutoRefundState,
  now: Date,
): Check<"before_deadline" | "open_claims" | "has_discounts"> {
  if (!hasPassed(state.claimDeadline, now)) {
    return failed("before_deadline");
  }

  if (state.openClaims > 0) {
    return failed("open_claims");
  }

  if (state.acceptedDiscounts.length > 0) {
    return failed("has_discounts");
  }

  return passed;
}

export function canRefundForFailedDelivery(decision: {
  landlordAccepted: boolean;
  mediatorRuledForTenant: boolean;
}): boolean {
  return decision.landlordAccepted || decision.mediatorRuledForTenant;
}

export function authorizesSplit(signers: readonly SplitSigner[]): boolean {
  const weight = sum([...new Set(signers)].map((signer) => SIGNER_WEIGHTS[signer]));

  return weight >= SPLIT_THRESHOLD;
}

export function checkMediationSplit(split: MediationSplit): Check<MediationSplitRejection> {
  const { request, distributions, parties } = split;

  if (!request.requestedBy) {
    return failed("no_party_request");
  }

  if (request.evidenceHashes.length === 0) {
    return failed("no_evidence");
  }

  if (!request.reasonHash) {
    return failed("no_reason");
  }

  if (!distributions.every((distribution) => isNonNegativeAmount(distribution.amount))) {
    return failed("invalid_amount");
  }

  const partyAddresses = [parties.tenant, parties.landlord];

  if (!distributions.every((distribution) => partyAddresses.includes(distribution.address))) {
    return failed("outside_parties");
  }

  if (sum(distributions.map((distribution) => distribution.amount)) !== split.balance) {
    return failed("not_full_balance");
  }

  return passed;
}

export function checkMediationKeys(keys: PlatformKeys): Check<"shared_key"> {
  const operationalKeys = [keys.worker, keys.admin, keys.sponsor];

  return operationalKeys.includes(keys.mediation) ? failed("shared_key") : passed;
}
