import {LeaseRecord, Error, PaymentRecord, EvidenceRecord, LeaseTerms, ClaimDecision, DepositOutcome, EvidenceKind, ContractEvent} from './types.js';
import {Result, Spec, AssembledTransaction, Client as ContractClient, ClientOptions as ContractClientOptions, MethodOptions, ExternalExecutableRef} from '@stellar/stellar-sdk/contract';
import {Address, xdr} from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';

export interface Client {
  lease({ lease_id }: { lease_id: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<LeaseRecord, Error>>>;
  payment({ lease_id, month }: { lease_id: Buffer; month: number }, options?: MethodOptions): Promise<AssembledTransaction<Result<PaymentRecord, Error>>>;
  evidence({ lease_id, hash }: { lease_id: Buffer; hash: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<EvidenceRecord, Error>>>;
  late_fee({ lease_id, month }: { lease_id: Buffer; month: number }, options?: MethodOptions): Promise<AssembledTransaction<Result<bigint, Error>>>;
  pay_rent({ lease_id, month }: { lease_id: Buffer; month: number }, options?: MethodOptions): Promise<AssembledTransaction<Result<PaymentRecord, Error>>>;
  accept_lease({ lease_id, rules_hash }: { lease_id: Buffer; rules_hash: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<null, Error>>>;
  propose_lease({ lease_id, terms }: { lease_id: Buffer; terms: LeaseTerms }, options?: MethodOptions): Promise<AssembledTransaction<Result<null, Error>>>;
  claim_decision({ lease_id, claim_id }: { lease_id: Buffer; claim_id: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<ClaimDecision, Error>>>;
  deposit_outcome({ lease_id }: { lease_id: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<DepositOutcome, Error>>>;
  record_evidence({ lease_id, by, kind, hash }: { lease_id: Buffer; by: string | Address; kind: EvidenceKind; hash: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<null, Error>>>;
  record_claim_decision({ lease_id, claim_id, reason_hash }: { lease_id: Buffer; claim_id: Buffer; reason_hash: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<null, Error>>>;
  record_deposit_outcome({ lease_id, escrow, to_tenant, to_landlord }: { lease_id: Buffer; escrow: string | Address; to_tenant: bigint; to_landlord: bigint }, options?: MethodOptions): Promise<AssembledTransaction<Result<null, Error>>>;
  record_payment_decision({ lease_id, month, paid_at, receipt_hash, reason_hash }: { lease_id: Buffer; month: number; paid_at: bigint; receipt_hash: Buffer; reason_hash: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<PaymentRecord, Error>>>;
  confirm_external_payment({ lease_id, month, paid_at, receipt_hash }: { lease_id: Buffer; month: number; paid_at: bigint; receipt_hash: Buffer }, options?: MethodOptions): Promise<AssembledTransaction<Result<PaymentRecord, Error>>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec(["AAAAAAAAAAAAAAAFbGVhc2UAAAAAAAABAAAAAAAAAAhsZWFzZV9pZAAAA+4AAAAQAAAAAQAAA+kAAAfQAAAAC0xlYXNlUmVjb3JkAAAAB9AAAAAFRXJyb3IAAAA=", "AAAAAAAAAAAAAAAHcGF5bWVudAAAAAACAAAAAAAAAAhsZWFzZV9pZAAAA+4AAAAQAAAAAAAAAAVtb250aAAAAAAAAAQAAAABAAAD6QAAB9AAAAANUGF5bWVudFJlY29yZAAAAAAAB9AAAAAFRXJyb3IAAAA=", "AAAAAAAAAAAAAAAIZXZpZGVuY2UAAAACAAAAAAAAAAhsZWFzZV9pZAAAA+4AAAAQAAAAAAAAAARoYXNoAAAD7gAAACAAAAABAAAD6QAAB9AAAAAORXZpZGVuY2VSZWNvcmQAAAAAB9AAAAAFRXJyb3IAAAA=", "AAAAAAAAAAAAAAAIbGF0ZV9mZWUAAAACAAAAAAAAAAhsZWFzZV9pZAAAA+4AAAAQAAAAAAAAAAVtb250aAAAAAAAAAQAAAABAAAD6QAAAAsAAAfQAAAABUVycm9yAAAA", "AAAAAAAAAAAAAAAIcGF5X3JlbnQAAAACAAAAAAAAAAhsZWFzZV9pZAAAA+4AAAAQAAAAAAAAAAVtb250aAAAAAAAAAQAAAABAAAD6QAAB9AAAAANUGF5bWVudFJlY29yZAAAAAAAB9AAAAAFRXJyb3IAAAA=", "AAAAAAAAAAAAAAAMYWNjZXB0X2xlYXNlAAAAAgAAAAAAAAAIbGVhc2VfaWQAAAPuAAAAEAAAAAAAAAAKcnVsZXNfaGFzaAAAAAAD7gAAACAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA", "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAQAAAAAAAAACHBsYXRmb3JtAAAAEwAAAAAAAAAIb3BlcmF0b3IAAAATAAAAAAAAAAR1c2RjAAAAEwAAAAAAAAADeGxtAAAAABMAAAAA", "AAAAAAAAAAAAAAANcHJvcG9zZV9sZWFzZQAAAAAAAAIAAAAAAAAACGxlYXNlX2lkAAAD7gAAABAAAAAAAAAABXRlcm1zAAAAAAAH0AAAAApMZWFzZVRlcm1zAAAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA", "AAAAAAAAAAAAAAAOY2xhaW1fZGVjaXNpb24AAAAAAAIAAAAAAAAACGxlYXNlX2lkAAAD7gAAABAAAAAAAAAACGNsYWltX2lkAAAD7gAAABAAAAABAAAD6QAAB9AAAAANQ2xhaW1EZWNpc2lvbgAAAAAAB9AAAAAFRXJyb3IAAAA=", "AAAAAAAAAAAAAAAPZGVwb3NpdF9vdXRjb21lAAAAAAEAAAAAAAAACGxlYXNlX2lkAAAD7gAAABAAAAABAAAD6QAAB9AAAAAORGVwb3NpdE91dGNvbWUAAAAAB9AAAAAFRXJyb3IAAAA=", "AAAAAAAAAAAAAAAPcmVjb3JkX2V2aWRlbmNlAAAAAAQAAAAAAAAACGxlYXNlX2lkAAAD7gAAABAAAAAAAAAAAmJ5AAAAAAATAAAAAAAAAARraW5kAAAH0AAAAAxFdmlkZW5jZUtpbmQAAAAAAAAABGhhc2gAAAPuAAAAIAAAAAEAAAPpAAAAAgAAB9AAAAAFRXJyb3IAAAA=", "AAAAAAAAAAAAAAAVcmVjb3JkX2NsYWltX2RlY2lzaW9uAAAAAAAAAwAAAAAAAAAIbGVhc2VfaWQAAAPuAAAAEAAAAAAAAAAIY2xhaW1faWQAAAPuAAAAEAAAAAAAAAALcmVhc29uX2hhc2gAAAAD7gAAACAAAAABAAAD6QAAAAIAAAfQAAAABUVycm9yAAAA", "AAAAAAAAAAAAAAAWcmVjb3JkX2RlcG9zaXRfb3V0Y29tZQAAAAAABAAAAAAAAAAIbGVhc2VfaWQAAAPuAAAAEAAAAAAAAAAGZXNjcm93AAAAAAATAAAAAAAAAAl0b190ZW5hbnQAAAAAAAALAAAAAAAAAAt0b19sYW5kbG9yZAAAAAALAAAAAQAAA+kAAAACAAAH0AAAAAVFcnJvcgAAAA==", "AAAAAAAAAAAAAAAXcmVjb3JkX3BheW1lbnRfZGVjaXNpb24AAAAABQAAAAAAAAAIbGVhc2VfaWQAAAPuAAAAEAAAAAAAAAAFbW9udGgAAAAAAAAEAAAAAAAAAAdwYWlkX2F0AAAAAAYAAAAAAAAADHJlY2VpcHRfaGFzaAAAA+4AAAAgAAAAAAAAAAtyZWFzb25faGFzaAAAAAPuAAAAIAAAAAEAAAPpAAAH0AAAAA1QYXltZW50UmVjb3JkAAAAAAAH0AAAAAVFcnJvcgAAAA==", "AAAAAAAAAAAAAAAYY29uZmlybV9leHRlcm5hbF9wYXltZW50AAAABAAAAAAAAAAIbGVhc2VfaWQAAAPuAAAAEAAAAAAAAAAFbW9udGgAAAAAAAAEAAAAAAAAAAdwYWlkX2F0AAAAAAYAAAAAAAAADHJlY2VpcHRfaGFzaAAAA+4AAAAgAAAAAQAAA+kAAAfQAAAADVBheW1lbnRSZWNvcmQAAAAAAAfQAAAABUVycm9yAAAA", "AAAAAgAAAAAAAAAAAAAAB0xhdGVGZWUAAAAAAwAAAAAAAAAAAAAABE5vbmUAAAABAAAAAAAAAAVGaXhlZAAAAAAAAAEAAAALAAAAAQAAAAAAAAAHUGVyY2VudAAAAAABAAAABA==", "AAAAAgAAAAAAAAAAAAAACEN1cnJlbmN5AAAAAgAAAAAAAAAAAAAABFVzZGMAAAAAAAAAAAAAAANYbG0A", "AAAAAgAAAAAAAAAAAAAACkxlYXNlU3RhdGUAAAAAAAIAAAAAAAAAAAAAAAhQcm9wb3NlZAAAAAAAAAAAAAAABkFncmVlZAAA", "AAAAAQAAAAAAAAAAAAAACkxlYXNlVGVybXMAAAAAAA0AAAAAAAAACmNsYWltX2RheXMAAAAAAAQAAAAAAAAACGN1cnJlbmN5AAAH0AAAAAhDdXJyZW5jeQAAAAAAAAAHZGVwb3NpdAAAAAALAAAAAAAAAAtmaXJzdF9tb250aAAAAAAEAAAAAAAAAApncmFjZV9kYXlzAAAAAAAEAAAAAAAAAAhsYW5kbG9yZAAAABMAAAAAAAAACmxhc3RfbW9udGgAAAAAAAQAAAAAAAAACGxhdGVfZmVlAAAH0AAAAAdMYXRlRmVlAAAAAAAAAAALcGF5bWVudF9kYXkAAAAABAAAAAAAAAAEcmVudAAAAAsAAAAAAAAAC3Jldmlld19kYXlzAAAAAAQAAAAAAAAACnJ1bGVzX2hhc2gAAAAAA+4AAAAgAAAAAAAAAAZ0ZW5hbnQAAAAAABM=", "AAAAAQAAAAAAAAAAAAAAC0xlYXNlUmVjb3JkAAAAAAQAAAAAAAAACWFncmVlZF9hdAAAAAAAA+gAAAAGAAAAAAAAAAVzdGF0ZQAAAAAAB9AAAAAKTGVhc2VTdGF0ZQAAAAAAAAAAAAVzdGF0cwAAAAAAB9AAAAAMUGF5bWVudFN0YXRzAAAAAAAAAAV0ZXJtcwAAAAAAB9AAAAAKTGVhc2VUZXJtcwAA", "AAAAAgAAAAAAAAAAAAAADEV2aWRlbmNlS2luZAAAAAMAAAAAAAAAAAAAAAtJbnZlbnRvcnlJbgAAAAAAAAAAAAAAAAxJbnZlbnRvcnlPdXQAAAAAAAAAAAAAAAVDbGFpbQAAAA==", "AAAAAQAAAAAAAAAAAAAADFBheW1lbnRTdGF0cwAAAAYAAAAAAAAADWluX2FwcF9tb250aHMAAAAAAAAEAAAAAAAAABlsYW5kbG9yZF9jb25maXJtZWRfbW9udGhzAAAAAAAABAAAAAAAAAAOb25fdGltZV9tb250aHMAAAAAAAQAAAAAAAAAC3BhaWRfbW9udGhzAAAAAAQAAAAAAAAAF3BsYXRmb3JtX2RlY2lkZWRfbW9udGhzAAAAAAQAAAAAAAAADHRvdGFsX21vbnRocwAAAAQ=", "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"]),
      options
    );
  }

   static deploy<T = Client>({ platform, operator, usdc, xlm }: { platform: string | Address; operator: string | Address; usdc: string | Address; xlm: string | Address }, options: MethodOptions & Omit<ContractClientOptions, 'contractId'> & { salt?: Buffer | Uint8Array; address?: string; } & ({ wasmHash: Buffer | string; format?: "hex" | "base64"; externalRef?: never; } | { externalRef: ExternalExecutableRef; wasmHash?: never; format?: never; })): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy({ platform, operator, usdc, xlm }, options);
  }
  public readonly fromJSON = {
    lease : this.txFromJSON<Result<LeaseRecord, Error>>,  payment : this.txFromJSON<Result<PaymentRecord, Error>>,  evidence : this.txFromJSON<Result<EvidenceRecord, Error>>,  late_fee : this.txFromJSON<Result<bigint, Error>>,  pay_rent : this.txFromJSON<Result<PaymentRecord, Error>>,  accept_lease : this.txFromJSON<Result<null, Error>>,  propose_lease : this.txFromJSON<Result<null, Error>>,  claim_decision : this.txFromJSON<Result<ClaimDecision, Error>>,  deposit_outcome : this.txFromJSON<Result<DepositOutcome, Error>>,  record_evidence : this.txFromJSON<Result<null, Error>>,  record_claim_decision : this.txFromJSON<Result<null, Error>>,  record_deposit_outcome : this.txFromJSON<Result<null, Error>>,  record_payment_decision : this.txFromJSON<Result<PaymentRecord, Error>>,  confirm_external_payment : this.txFromJSON<Result<PaymentRecord, Error>>
  };

  /**
   * Parse a raw contract event (topics + data) into a typed {@link ContractEvent}.
   */
  parseEvent(topics: xdr.ScVal[] | string[], data: xdr.ScVal | string): ContractEvent | undefined {
    return this.spec.parseEvent(topics, data) as ContractEvent | undefined;
  }
  /**
   * Build a topics filter row for the "LeaseAgreed" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  leaseAgreedEventFilter(topicValues?: { lease_id?: Buffer }): string[] {
    return this.spec.eventTopicFilter("LeaseAgreed", topicValues);
  }
  /**
   * Build a topics filter row for the "ClaimDecided" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  claimDecidedEventFilter(topicValues?: { lease_id?: Buffer }): string[] {
    return this.spec.eventTopicFilter("ClaimDecided", topicValues);
  }
  /**
   * Build a topics filter row for the "RentRecorded" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  rentRecordedEventFilter(topicValues?: { lease_id?: Buffer; month?: number }): string[] {
    return this.spec.eventTopicFilter("RentRecorded", topicValues);
  }
  /**
   * Build a topics filter row for the "LeaseProposed" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  leaseProposedEventFilter(topicValues?: { lease_id?: Buffer }): string[] {
    return this.spec.eventTopicFilter("LeaseProposed", topicValues);
  }
  /**
   * Build a topics filter row for the "DepositSettled" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  depositSettledEventFilter(topicValues?: { lease_id?: Buffer }): string[] {
    return this.spec.eventTopicFilter("DepositSettled", topicValues);
  }
  /**
   * Build a topics filter row for the "EvidenceRecorded" event, for use in `Api.EventFilter.topics` when calling `server.getEvents`. Omitted fields match any value.
   */
  evidenceRecordedEventFilter(topicValues?: { lease_id?: Buffer }): string[] {
    return this.spec.eventTopicFilter("EvidenceRecorded", topicValues);
  }
}