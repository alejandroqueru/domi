import type { LeaseCurrency, TimeScale } from "@domi/domain";
import type { ClaimStore } from "./db/claim-store";
import type { EscrowEventStore } from "./db/escrow-event-store";
import type { InventoryStore } from "./db/inventory-store";
import type { InvitationStore } from "./db/invitation-store";
import type { Lease, LeaseStore } from "./db/lease-store";
import type { PendingTransactionStore } from "./db/pending-transaction-store";
import type { PropertyStore } from "./db/property-store";
import type { FileUploader } from "./lib/supabase/evidence-storage";
import type { UnsignedTransaction } from "./lib/stellar/unsigned-transaction";
import type { UrlSigner } from "./lib/supabase/url-signer";

export type AccountSigners = { mediumThreshold: number; signers: { key: string; weight: number }[] };

export type ReadAccountSigners = (address: string) => Promise<AccountSigners | null>;

export type User = { id: string; walletAddress: string };

export type UserStore = { findOrCreateByWallet(walletAddress: string): Promise<User> };

export type FileStorage = { upload: FileUploader; signUrls: UrlSigner };

export type EvidenceKind = "InventoryIn" | "InventoryOut" | "Claim";

export type EvidenceRecord = { leaseId: string; by: string; kind: EvidenceKind; hash: string };

export type ClaimDecisionRecord = { leaseId: string; claimId: string; reasonHash: string; mediator: string };

export type DepositOutcomeRecord = { leaseId: string; escrow: string; toTenant: number; toLandlord: number };

export type LeaseChain = {
  buildProposal(lease: Lease): Promise<UnsignedTransaction>;
  buildAcceptance(lease: Lease): Promise<UnsignedTransaction>;
  buildEvidence(evidence: EvidenceRecord): Promise<UnsignedTransaction>;
  buildClaimDecision(decision: ClaimDecisionRecord): Promise<UnsignedTransaction>;
  recordDepositOutcome(outcome: DepositOutcomeRecord): Promise<string>;
};

export type EscrowSetup = {
  leaseId: string;
  currency: LeaseCurrency;
  depositAmount: number;
  landlord: string;
  tenant: string;
  settlement: string;
};

export type EscrowFunding = { contractId: string; funder: string; amount: number };

export type EscrowService = {
  deploy(setup: EscrowSetup): Promise<{ contractId: string; txHash: string }>;
  buildFunding(funding: EscrowFunding): Promise<UnsignedTransaction>;
  releaseToTenant(contractId: string): Promise<string>;
};

export type SettlementAccounts = {
  create(parties: { tenant: string; landlord: string }): Promise<{ address: string; txHash: string }>;
};

export type Blockchain = {
  networkPassphrase: string;
  lease: LeaseChain;
  escrow: EscrowService;
  settlements: SettlementAccounts;
  submit(signedXdr: string): Promise<string>;
};

export type AppDeps = {
  sessionSecret: string;
  now: () => Date;
  timeScale: TimeScale;
  appUrl: string;
  mediationAddress: string;
  readAccountSigners: ReadAccountSigners;
  users: UserStore;
  properties: PropertyStore;
  leases: LeaseStore;
  invitations: InvitationStore;
  inventory: InventoryStore;
  claims: ClaimStore;
  pendingTransactions: PendingTransactionStore;
  escrowEvents: EscrowEventStore;
  files: FileStorage;
  chain: Blockchain;
};
