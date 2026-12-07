import {Address} from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';

    /**
 * Union: LateFee
 */
 export type LateFee =
  { tag: "None"; values: void } |
  { tag: "Fixed"; values: readonly [bigint] } |
  { tag: "Percent"; values: readonly [number] };

/**
 * Union: Currency
 */
 export type Currency =
  { tag: "Usdc"; values: void } |
  { tag: "Xlm"; values: void };

/**
 * Union: LeaseState
 */
 export type LeaseState =
  { tag: "Proposed"; values: void } |
  { tag: "Agreed"; values: void };

/**
 * Struct: LeaseTerms
 */
export interface LeaseTerms {
  claim_days: number;
  currency: Currency;
  deposit: bigint;
  first_month: number;
  grace_days: number;
  landlord: string;
  last_month: number;
  late_fee: LateFee;
  payment_day: number;
  rent: bigint;
  review_days: number;
  rules_hash: Buffer;
  tenant: string;
}

/**
 * Struct: LeaseRecord
 */
export interface LeaseRecord {
  agreed_at: bigint | null;
  state: LeaseState;
  stats: PaymentStats;
  terms: LeaseTerms;
}

/**
 * Union: EvidenceKind
 */
 export type EvidenceKind =
  { tag: "InventoryIn"; values: void } |
  { tag: "InventoryOut"; values: void } |
  { tag: "Claim"; values: void };

/**
 * Struct: PaymentStats
 */
export interface PaymentStats {
  in_app_months: number;
  landlord_confirmed_months: number;
  on_time_months: number;
  paid_months: number;
  platform_decided_months: number;
  total_months: number;
}

/**
 * Struct: ClaimDecision
 */
export interface ClaimDecision {
  decided_at: bigint;
  reason_hash: Buffer;
}

/**
 * Struct: PaymentRecord
 */
export interface PaymentRecord {
  amount: bigint;
  late_fee: bigint;
  on_time: boolean;
  paid_at: bigint;
  reason_hash: Buffer | null;
  receipt_hash: Buffer | null;
  source: PaymentSource;
}

/**
 * Union: PaymentSource
 */
 export type PaymentSource =
  { tag: "App"; values: void } |
  { tag: "Landlord"; values: void } |
  { tag: "Platform"; values: void };

/**
 * Struct: DepositOutcome
 */
export interface DepositOutcome {
  escrow: string;
  settled_at: bigint;
  to_landlord: bigint;
  to_tenant: bigint;
}

/**
 * Struct: EvidenceRecord
 */
export interface EvidenceRecord {
  by: string;
  kind: EvidenceKind;
  recorded_at: bigint;
}

/**
 * Error Enum: Error
 */
export const Error = {
  1 : { message: "NotConfigured" },
  2 : { message: "LeaseExists" },
  3 : { message: "LeaseNotFound" },
  4 : { message: "InvalidTerms" },
  5 : { message: "RulesMismatch" },
  6 : { message: "NotProposed" },
  7 : { message: "NotAgreed" },
  8 : { message: "InvalidMonth" },
  9 : { message: "AlreadyPaid" },
  11 : { message: "InvalidTimestamp" },
  12 : { message: "PaymentNotFound" },
  13 : { message: "NotAParty" },
  14 : { message: "EvidenceExists" },
  15 : { message: "EvidenceNotFound" },
  16 : { message: "DecisionExists" },
  17 : { message: "DecisionNotFound" },
  18 : { message: "Overflow" },
  19 : { message: "DepositAlreadySettled" },
  20 : { message: "DepositNotSettled" },
  21 : { message: "InvalidOutcome" }
}

/**
 * Event: LeaseAgreed
 */
export interface LeaseAgreedEvent {
  name: "LeaseAgreed";
  data: {
    lease_id: Buffer;
    rules_hash?: Buffer;
  };
}

/**
 * Event: ClaimDecided
 */
export interface ClaimDecidedEvent {
  name: "ClaimDecided";
  data: {
    lease_id: Buffer;
    claim_id?: Buffer;
    reason_hash?: Buffer;
  };
}

/**
 * Event: RentRecorded
 */
export interface RentRecordedEvent {
  name: "RentRecorded";
  data: {
    lease_id: Buffer;
    month: number;
    payment?: PaymentRecord;
  };
}

/**
 * Event: LeaseProposed
 */
export interface LeaseProposedEvent {
  name: "LeaseProposed";
  data: {
    lease_id: Buffer;
    landlord?: string;
    tenant?: string;
    rules_hash?: Buffer;
  };
}

/**
 * Event: DepositSettled
 */
export interface DepositSettledEvent {
  name: "DepositSettled";
  data: {
    lease_id: Buffer;
    escrow?: string;
    to_tenant?: bigint;
    to_landlord?: bigint;
  };
}

/**
 * Event: EvidenceRecorded
 */
export interface EvidenceRecordedEvent {
  name: "EvidenceRecorded";
  data: {
    lease_id: Buffer;
    hash?: Buffer;
    kind?: EvidenceKind;
    by?: string;
  };
}
    export type ContractEvent = LeaseAgreedEvent | ClaimDecidedEvent | RentRecordedEvent | LeaseProposedEvent | DepositSettledEvent | EvidenceRecordedEvent;
    