import { CLAIM_TYPES, LEASE_CURRENCIES, LEASE_STATUSES, RENT_MONTH_STATUSES } from "@domi/domain";
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid().primaryKey().defaultRandom();
const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();
const moment = () => timestamp({ withTimezone: true });
const amount = () => bigint({ mode: "number" });
const SHA256_HEX = sql.raw(`'^[0-9a-f]{64}$'`);

export const leaseStatus = pgEnum("lease_status", LEASE_STATUSES);
export const currency = pgEnum("currency", LEASE_CURRENCIES);
export const identityDocument = pgEnum("identity_document", ["cedula", "dimex", "pasaporte"]);
export const userRole = pgEnum("user_role", ["host", "tenant"]);
export const lateFeeKind = pgEnum("late_fee_kind", ["fixed", "percent"]);
export const inventoryPhase = pgEnum("inventory_phase", ["entrada", "salida"]);
export const rentMethod = pgEnum("rent_method", ["usdc", "xlm", "sinpe"]);
export const rentMonthStatus = pgEnum("rent_month_status", RENT_MONTH_STATUSES);
export const paymentConfirmer = pgEnum("payment_confirmer", ["landlord", "platform_decision"]);
export const claimType = pgEnum("claim_type", CLAIM_TYPES);
export const claimStatus = pgEnum("claim_status", ["abierto", "aceptado", "disputado", "en_mediacion", "resuelto"]);
export const claimResolution = pgEnum("claim_resolution", ["pagado_ahora", "descuento_deposito", "plataforma", "devolucion_total"]);
export const claimFavor = pgEnum("claim_favor", ["tenant", "landlord"]);
export const rampProvider = pgEnum("ramp_provider", ["moonpay", "moneygram"]);
export const RAMP_STATUSES = ["created", "waitingPayment", "pending", "waitingAuthorization", "completed", "failed"] as const;
export const rampStatus = pgEnum("ramp_status", RAMP_STATUSES);
export const PENDING_TRANSACTION_KINDS = [
  "propose_lease",
  "accept_lease",
  "fund_escrow",
  "deliver_keys",
  "confirm_entry",
  "anchor_claim",
  "decide_claim",
  "settle_deposit",
  "pay_rent",
  "confirm_rent",
  "decide_rent",
  "convert_to_usdc",
] as const;
export const pendingTransactionKind = pgEnum("pending_transaction_kind", PENDING_TRANSACTION_KINDS);

export const users = pgTable("users", {
  id: id(),
  walletAddress: text().notNull().unique("users_wallet_address_unique"),
  firstName: text(),
  lastNames: text(),
  email: text(),
  role: userRole(),
  photoPath: text(),
  documentType: identityDocument(),
  documentNumber: text(),
  createdAt: createdAt(),
}).enableRLS();

export const properties = pgTable(
  "properties",
  {
    id: id(),
    hostId: uuid()
      .notNull()
      .references(() => users.id),
    name: text().notNull(),
    province: text().notNull(),
    canton: text().notNull(),
    district: text().notNull(),
    addressLine: text(),
    createdAt: createdAt(),
  },
  (table) => [index().on(table.hostId)],
).enableRLS();

export const propertyPhotos = pgTable(
  "property_photos",
  {
    id: id(),
    propertyId: uuid()
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    storagePath: text().notNull(),
    position: integer().notNull(),
    createdAt: createdAt(),
  },
  (table) => [index().on(table.propertyId)],
).enableRLS();

export const leases = pgTable(
  "leases",
  {
    id: id(),
    propertyId: uuid()
      .notNull()
      .references(() => properties.id),
    hostId: uuid()
      .notNull()
      .references(() => users.id),
    tenantId: uuid().references(() => users.id),
    status: leaseStatus().notNull().default("invitado"),
    currency: currency().notNull(),
    rentAmount: amount().notNull(),
    depositAmount: amount().notNull(),
    paymentDay: smallint().notNull(),
    startDate: date().notNull(),
    endDate: date().notNull(),
    reviewPeriodDays: integer().notNull().default(3),
    claimPeriodDays: integer().notNull().default(15),
    lateFeeKind: lateFeeKind(),
    lateFeeValue: amount(),
    lateFeeGraceDays: integer().notNull().default(0),
    rulesHash: text(),
    rulesAcceptedAt: moment(),
    entryInventoryHash: text(),
    keysDeliveredAt: moment(),
    chainProposedAt: moment(),
    chainAgreedAt: moment(),
    escrowContractId: text(),
    settlementAddress: text(),
    createdAt: createdAt(),
    updatedAt: moment()
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index().on(table.hostId),
    index().on(table.tenantId),
    index().on(table.propertyId),
    uniqueIndex("one_open_lease_per_property")
      .on(table.propertyId)
      .where(sql`${table.status} not in ('liberado', 'cancelado')`),
    check("rent_is_positive", sql`${table.rentAmount} > 0`),
    check("deposit_is_positive", sql`${table.depositAmount} > 0`),
    check("payment_day_in_month", sql`${table.paymentDay} between 1 and 31`),
    check("dates_are_ordered", sql`${table.endDate} > ${table.startDate}`),
    check("periods_are_positive", sql`${table.reviewPeriodDays} > 0 and ${table.claimPeriodDays} > 0`),
    check("grace_is_not_negative", sql`${table.lateFeeGraceDays} >= 0`),
    check("host_is_not_tenant", sql`${table.tenantId} is null or ${table.tenantId} <> ${table.hostId}`),
    check(
      "late_fee_is_complete",
      sql`(${table.lateFeeKind} is null) = (${table.lateFeeValue} is null) and (${table.lateFeeValue} is null or ${table.lateFeeValue} > 0)`,
    ),
  ],
).enableRLS();

export const invitations = pgTable(
  "invitations",
  {
    id: id(),
    leaseId: uuid()
      .notNull()
      .references(() => leases.id),
    tokenHash: text().notNull().unique("invitations_token_hash_unique"),
    expiresAt: moment().notNull(),
    usedAt: moment(),
    usedBy: uuid().references(() => users.id),
    revokedAt: moment(),
    createdAt: createdAt(),
  },
  (table) => [
    index().on(table.leaseId),
    index().on(table.usedBy),
    uniqueIndex("one_open_invitation_per_lease")
      .on(table.leaseId)
      .where(sql`${table.usedAt} is null and ${table.revokedAt} is null`),
  ],
).enableRLS();

export const inventoryItems = pgTable(
  "inventory_items",
  {
    id: id(),
    leaseId: uuid()
      .notNull()
      .references(() => leases.id),
    phase: inventoryPhase().notNull(),
    space: text().notNull(),
    note: text(),
    storagePath: text().notNull(),
    sha256: text().notNull(),
    isAnnex: boolean().notNull().default(false),
    uploadedBy: uuid()
      .notNull()
      .references(() => users.id),
    uploadedAt: createdAt(),
  },
  (table) => [
    index().on(table.leaseId),
    index().on(table.uploadedBy),
    check("sha256_is_hex", sql`${table.sha256} ~ ${SHA256_HEX}`),
  ],
).enableRLS();

export const rentPayments = pgTable(
  "rent_payments",
  {
    id: id(),
    leaseId: uuid()
      .notNull()
      .references(() => leases.id),
    month: text().notNull(),
    method: rentMethod().notNull(),
    amount: amount().notNull(),
    txHash: text(),
    status: rentMonthStatus().notNull(),
    paidAt: moment(),
    confirmedBy: paymentConfirmer(),
    confirmedAt: moment(),
    decisionRequestedAt: moment(),
    rejectedAt: moment(),
    decisionSummary: text(),
    reasonHash: text(),
    createdAt: createdAt(),
  },
  (table) => [
    unique("rent_payments_lease_month_unique").on(table.leaseId, table.month),
    check("month_is_valid", sql`${table.month} ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`),
    check("rent_payment_is_positive", sql`${table.amount} > 0`),
  ],
).enableRLS();

export const claims = pgTable(
  "claims",
  {
    id: id(),
    leaseId: uuid()
      .notNull()
      .references(() => leases.id),
    type: claimType().notNull(),
    openedBy: uuid()
      .notNull()
      .references(() => users.id),
    amount: amount().notNull(),
    status: claimStatus().notNull().default("abierto"),
    description: text(),
    resolution: claimResolution(),
    decidedFor: claimFavor(),
    citedInventoryItemId: uuid().references(() => inventoryItems.id),
    rentMonth: text(),
    decisionSummary: text(),
    reasonHash: text(),
    respondedAt: moment(),
    resolvedAt: moment(),
    createdAt: createdAt(),
  },
  (table) => [
    index().on(table.leaseId),
    index().on(table.openedBy),
    index().on(table.citedInventoryItemId),
    uniqueIndex("one_late_fee_claim_per_month").on(table.leaseId, table.rentMonth).where(sql`${table.rentMonth} is not null`),
    check("claim_is_positive", sql`${table.amount} > 0`),
  ],
).enableRLS();

export const claimEvidence = pgTable(
  "claim_evidence",
  {
    id: id(),
    claimId: uuid()
      .notNull()
      .references(() => claims.id),
    storagePath: text().notNull(),
    sha256: text().notNull(),
    isInvoice: boolean().notNull().default(false),
    uploadedBy: uuid()
      .notNull()
      .references(() => users.id),
    uploadedAt: createdAt(),
  },
  (table) => [
    index().on(table.claimId),
    index().on(table.uploadedBy),
    check("sha256_is_hex", sql`${table.sha256} ~ ${SHA256_HEX}`),
  ],
).enableRLS();

export const paymentReceipts = pgTable(
  "payment_receipts",
  {
    id: id(),
    rentPaymentId: uuid().references(() => rentPayments.id),
    claimId: uuid().references(() => claims.id),
    storagePath: text().notNull(),
    sha256: text().notNull(),
    uploadedBy: uuid()
      .notNull()
      .references(() => users.id),
    uploadedAt: createdAt(),
  },
  (table) => [
    index().on(table.rentPaymentId),
    index().on(table.claimId),
    index().on(table.uploadedBy),
    check("sha256_is_hex", sql`${table.sha256} ~ ${SHA256_HEX}`),
    check("receipt_has_one_target", sql`num_nonnulls(${table.rentPaymentId}, ${table.claimId}) = 1`),
  ],
).enableRLS();

export const rampOrders = pgTable(
  "ramp_orders",
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id),
    leaseId: uuid().references(() => leases.id),
    provider: rampProvider().notNull(),
    externalId: text(),
    status: rampStatus().notNull().default("created"),
    walletAddress: text().notNull(),
    currencyCode: text().notNull(),
    fiatAmount: amount(),
    cryptoAmount: amount(),
    cryptoTxHash: text(),
    createdAt: createdAt(),
    updatedAt: moment()
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index().on(table.userId), index().on(table.leaseId), check("fiat_is_positive", sql`${table.fiatAmount} > 0`)],
).enableRLS();

export const escrowEvents = pgTable(
  "escrow_events",
  {
    id: id(),
    leaseId: uuid()
      .notNull()
      .references(() => leases.id),
    kind: text().notNull(),
    txHash: text(),
    details: jsonb(),
    createdAt: createdAt(),
  },
  (table) => [index().on(table.leaseId)],
).enableRLS();

export const pendingTransactions = pgTable(
  "pending_transactions",
  {
    id: id(),
    leaseId: uuid()
      .notNull()
      .references(() => leases.id),
    signerId: uuid()
      .notNull()
      .references(() => users.id),
    kind: pendingTransactionKind().notNull(),
    rentMonth: text(),
    claimId: uuid().references(() => claims.id),
    unsignedXdr: text().notNull(),
    txHash: text().notNull().unique("pending_transactions_tx_hash_unique"),
    expiresAt: moment().notNull(),
    submittedAt: moment(),
    createdAt: createdAt(),
  },
  (table) => [
    index().on(table.leaseId),
    index().on(table.signerId),
    index().on(table.claimId),
    uniqueIndex("one_open_transaction_per_lease_kind")
      .on(table.leaseId, table.kind)
      .where(sql`${table.submittedAt} is null`),
    check("tx_hash_is_hex", sql`${table.txHash} ~ ${SHA256_HEX}`),
  ],
).enableRLS();

export const depositSettlements = pgTable(
  "deposit_settlements",
  {
    leaseId: uuid()
      .primaryKey()
      .references(() => leases.id),
    toTenant: amount().notNull(),
    toLandlord: amount().notNull(),
    unsignedXdr: text().notNull(),
    txHash: text().notNull(),
    signedXdr: text(),
    expiresAt: moment().notNull(),
    tenantSignedAt: moment(),
    landlordSignedAt: moment(),
    mediationRequestedBy: uuid().references(() => users.id),
    mediationRequestedAt: moment(),
    submittedAt: moment(),
    createdAt: createdAt(),
  },
  (table) => [
    index().on(table.mediationRequestedBy),
    check("settlement_amounts_are_valid", sql`${table.toTenant} >= 0 and ${table.toLandlord} >= 0 and ${table.toTenant} + ${table.toLandlord} > 0`),
    check("settlement_tx_hash_is_hex", sql`${table.txHash} ~ ${SHA256_HEX}`),
  ],
).enableRLS();

export const testClock = pgTable(
  "test_clock",
  {
    id: smallint().primaryKey().default(1),
    offsetMs: bigint({ mode: "number" }).notNull().default(0),
    updatedAt: moment().notNull().defaultNow(),
  },
  (table) => [check("single_test_clock", sql`${table.id} = 1`), check("offset_is_not_negative", sql`${table.offsetMs} >= 0`)],
).enableRLS();
