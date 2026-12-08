import type { LeaseCurrency, TimeScale } from "@domi/domain";
import type { ClaimStore } from "./db/claim-store";
import type { DepositSettlementStore } from "./db/deposit-settlement-store";
import type { EscrowEventStore } from "./db/escrow-event-store";
import type { InventoryStore } from "./db/inventory-store";
import type { InvitationStore } from "./db/invitation-store";
import type { Lease, LeaseStore } from "./db/lease-store";
import type { ProfileStore } from "./db/profile-store";
import type { PendingTransactionStore } from "./db/pending-transaction-store";
import type { PropertyStore } from "./db/property-store";
import type { RampOrderStore } from "./db/ramp-order-store";
import type { RentStore } from "./db/rent-store";
import type { FileUploader } from "./lib/supabase/evidence-storage";
import type { UnsignedTransaction } from "./lib/stellar/unsigned-transaction";
import type { UrlSigner } from "./lib/supabase/url-signer";

export type AccountSigners = { mediumThreshold: number; signers: { key: string; weight: number }[] };

export type ReadAccountSigners = (address: string) => Promise<AccountSigners | null>;

export type User = { id: string; walletAddress: string };

export type UserStore = { findOrCreateByWallet(walletAddress: string): Promise<User>; exists(user: User): Promise<boolean> };

export type FileStorage = { upload: FileUploader; signUrls: UrlSigner };

export type EvidenceKind = "InventoryIn" | "InventoryOut" | "Claim";

export type EvidenceRecord = { leaseId: string; by: string; kind: EvidenceKind; hash: string };

export type ClaimDecisionRecord = { leaseId: string; claimId: string; reasonHash: string; mediator: string };

export type RentPaymentRequest = { leaseId: string; tenant: string; month: string };

export type ExternalRentConfirmation = { leaseId: string; landlord: string; month: string; paidAt: Date; receiptHash: string };

export type RentPaymentDecision = { leaseId: string; month: string; paidAt: Date; receiptHash: string; reasonHash: string; mediator: string };

export type DepositOutcomeRecord = { leaseId: string; escrow: string; toTenant: number; toLandlord: number };

export type LeaseChain = {
  buildProposal(lease: Lease): Promise<UnsignedTransaction>;
  buildAcceptance(lease: Lease): Promise<UnsignedTransaction>;
  buildEvidence(evidence: EvidenceRecord): Promise<UnsignedTransaction>;
  buildClaimDecision(decision: ClaimDecisionRecord): Promise<UnsignedTransaction>;
  buildRentPayment(payment: RentPaymentRequest): Promise<UnsignedTransaction>;
  buildExternalConfirmation(confirmation: ExternalRentConfirmation): Promise<UnsignedTransaction>;
  buildPaymentDecision(decision: RentPaymentDecision): Promise<UnsignedTransaction>;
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

export type EscrowDistribution = { address: string; amount: number };

export type EscrowResolution = {
  contractId: string;
  settlement: string;
  distributions: EscrowDistribution[];
  validUntil: Date;
};

export type EscrowService = {
  deploy(setup: EscrowSetup): Promise<{ contractId: string; txHash: string }>;
  buildFunding(funding: EscrowFunding): Promise<UnsignedTransaction>;
  releaseToTenant(contractId: string): Promise<string>;
  openDispute(contractId: string, reason: string): Promise<string>;
  buildResolution(resolution: EscrowResolution): Promise<UnsignedTransaction>;
};

export type SettlementAccounts = {
  create(parties: { tenant: string; landlord: string }): Promise<{ address: string; txHash: string }>;
};

export type UsdcConversion = UnsignedTransaction & { xlmQuote: number; xlmMax: number };

export type UsdcConversions = {
  buildXlmToUsdc(request: { wallet: string; usdcAmount: number }): Promise<UsdcConversion>;
};

export type Blockchain = {
  networkPassphrase: string;
  lease: LeaseChain;
  escrow: EscrowService;
  settlements: SettlementAccounts;
  conversions: UsdcConversions;
  submit(signedXdr: string): Promise<string>;
};

export type RampStatus = "created" | "waitingPayment" | "pending" | "waitingAuthorization" | "completed" | "failed";

export type RampOrderUpdate = { orderId: string; externalId: string | null; status: RampStatus; cryptoAmount: number | null; cryptoTxHash: string | null };

export type RampWidgetOrder = { id: string; userId: string; walletAddress: string; currencyCode: string; fiatCents: number };

export type RampService = {
  mock: boolean;
  widgetUrl(order: RampWidgetOrder): string;
  fetchOrder(orderId: string): Promise<RampOrderUpdate | null>;
  readWebhook(header: string | undefined, rawBody: string, now: Date): RampOrderUpdate | null;
};

export type MockRampFunder = (request: {
  walletAddress: string;
  fiatCents: number;
}) => Promise<{ cryptoAmount: number; cryptoTxHash: string }>;

export type TestClock = {
  refresh(): Promise<void>;
  advance(milliseconds: number): Promise<Date>;
};

export type AppDeps = {
  sessionSecret: string;
  cronSecret: string;
  now: () => Date;
  networkNow: () => Date;
  testClock: TestClock | null;
  timeScale: TimeScale;
  appUrl: string;
  mediationAddress: string;
  readAccountSigners: ReadAccountSigners;
  users: UserStore;
  profiles: ProfileStore;
  properties: PropertyStore;
  leases: LeaseStore;
  invitations: InvitationStore;
  inventory: InventoryStore;
  claims: ClaimStore;
  pendingTransactions: PendingTransactionStore;
  escrowEvents: EscrowEventStore;
  depositSettlements: DepositSettlementStore;
  rent: RentStore;
  files: FileStorage;
  chain: Blockchain;
  ramps: RampService | null;
  fundMockRamp: MockRampFunder | null;
  rampOrders: RampOrderStore;
  rampCurrency: string;
};
