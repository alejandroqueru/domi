CREATE TYPE "public"."claim_resolution" AS ENUM('pagado_ahora', 'descuento_deposito', 'plataforma');--> statement-breakpoint
CREATE TYPE "public"."claim_status" AS ENUM('abierto', 'aceptado', 'disputado', 'en_mediacion', 'resuelto');--> statement-breakpoint
CREATE TYPE "public"."claim_type" AS ENUM('multa_atraso', 'arreglo', 'entrega');--> statement-breakpoint
CREATE TYPE "public"."currency" AS ENUM('USD', 'CRC');--> statement-breakpoint
CREATE TYPE "public"."identity_document" AS ENUM('cedula', 'dimex', 'pasaporte');--> statement-breakpoint
CREATE TYPE "public"."inventory_phase" AS ENUM('entrada', 'salida');--> statement-breakpoint
CREATE TYPE "public"."late_fee_kind" AS ENUM('fixed', 'percent');--> statement-breakpoint
CREATE TYPE "public"."lease_status" AS ENUM('borrador', 'invitado', 'aceptado', 'depositado', 'en_revision_entrada', 'activo', 'finalizado', 'en_reclamo', 'liberado', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."payment_confirmer" AS ENUM('landlord', 'platform_decision');--> statement-breakpoint
CREATE TYPE "public"."ramp_provider" AS ENUM('moonpay', 'moneygram');--> statement-breakpoint
CREATE TYPE "public"."rent_method" AS ENUM('usdc', 'xlm', 'sinpe', 'xml');--> statement-breakpoint
CREATE TYPE "public"."rent_month_status" AS ENUM('pendiente', 'pagada_a_tiempo', 'pagada_con_atraso', 'pendiente_confirmacion', 'vencida');--> statement-breakpoint
CREATE TABLE "claim_evidence" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"claim_id" uuid NOT NULL,
	"storage_path" text NOT NULL,
	"sha256" text NOT NULL,
	"uploaded_by" uuid NOT NULL,
	"uploaded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sha256_is_hex" CHECK ("claim_evidence"."sha256" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
ALTER TABLE "claim_evidence" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "claims" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lease_id" uuid NOT NULL,
	"type" "claim_type" NOT NULL,
	"opened_by" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"status" "claim_status" DEFAULT 'abierto' NOT NULL,
	"resolution" "claim_resolution",
	"cited_inventory_item_id" uuid,
	"decision_summary" text,
	"reason_hash" text,
	"responded_at" timestamp with time zone,
	"resolved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "claim_is_positive" CHECK ("claims"."amount" > 0)
);
--> statement-breakpoint
ALTER TABLE "claims" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "escrow_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lease_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"tx_hash" text,
	"details" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "escrow_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "inventory_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lease_id" uuid NOT NULL,
	"phase" "inventory_phase" NOT NULL,
	"space" text NOT NULL,
	"note" text,
	"storage_path" text NOT NULL,
	"sha256" text NOT NULL,
	"is_annex" boolean DEFAULT false NOT NULL,
	"uploaded_by" uuid NOT NULL,
	"uploaded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sha256_is_hex" CHECK ("inventory_items"."sha256" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
ALTER TABLE "inventory_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lease_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"used_by" uuid,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invitations_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
ALTER TABLE "invitations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "leases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_id" uuid NOT NULL,
	"host_id" uuid NOT NULL,
	"tenant_id" uuid,
	"status" "lease_status" DEFAULT 'invitado' NOT NULL,
	"currency" "currency" NOT NULL,
	"rent_amount" bigint NOT NULL,
	"deposit_amount" bigint NOT NULL,
	"payment_day" smallint NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"review_period_days" integer DEFAULT 3 NOT NULL,
	"claim_period_days" integer DEFAULT 15 NOT NULL,
	"late_fee_kind" "late_fee_kind",
	"late_fee_value" bigint,
	"late_fee_grace_days" integer DEFAULT 0 NOT NULL,
	"rules_hash" text,
	"rules_accepted_at" timestamp with time zone,
	"keys_delivered_at" timestamp with time zone,
	"escrow_contract_id" text,
	"settlement_address" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rent_is_positive" CHECK ("leases"."rent_amount" > 0),
	CONSTRAINT "deposit_is_positive" CHECK ("leases"."deposit_amount" > 0),
	CONSTRAINT "payment_day_in_month" CHECK ("leases"."payment_day" between 1 and 31),
	CONSTRAINT "dates_are_ordered" CHECK ("leases"."end_date" > "leases"."start_date"),
	CONSTRAINT "periods_are_positive" CHECK ("leases"."review_period_days" > 0 and "leases"."claim_period_days" > 0),
	CONSTRAINT "grace_is_not_negative" CHECK ("leases"."late_fee_grace_days" >= 0),
	CONSTRAINT "host_is_not_tenant" CHECK ("leases"."tenant_id" is null or "leases"."tenant_id" <> "leases"."host_id"),
	CONSTRAINT "late_fee_is_complete" CHECK (("leases"."late_fee_kind" is null) = ("leases"."late_fee_value" is null) and ("leases"."late_fee_value" is null or "leases"."late_fee_value" > 0))
);
--> statement-breakpoint
ALTER TABLE "leases" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "payment_receipts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rent_payment_id" uuid,
	"claim_id" uuid,
	"storage_path" text NOT NULL,
	"sha256" text NOT NULL,
	"uploaded_by" uuid NOT NULL,
	"uploaded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sha256_is_hex" CHECK ("payment_receipts"."sha256" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "receipt_has_one_target" CHECK (num_nonnulls("payment_receipts"."rent_payment_id", "payment_receipts"."claim_id") = 1)
);
--> statement-breakpoint
ALTER TABLE "payment_receipts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "properties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"host_id" uuid NOT NULL,
	"name" text NOT NULL,
	"province" text NOT NULL,
	"canton" text NOT NULL,
	"district" text NOT NULL,
	"address_line" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "properties" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "property_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_id" uuid NOT NULL,
	"storage_path" text NOT NULL,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "property_photos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "ramp_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"provider" "ramp_provider" NOT NULL,
	"external_id" text,
	"status" text NOT NULL,
	"fiat_amount" bigint,
	"crypto_amount" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ramp_orders" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "rent_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lease_id" uuid NOT NULL,
	"month" text NOT NULL,
	"method" "rent_method" NOT NULL,
	"amount" bigint NOT NULL,
	"tx_hash" text,
	"status" "rent_month_status" NOT NULL,
	"paid_at" timestamp with time zone,
	"confirmed_by" "payment_confirmer",
	"confirmed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rent_payments_lease_month_unique" UNIQUE("lease_id","month"),
	CONSTRAINT "month_is_valid" CHECK ("rent_payments"."month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
	CONSTRAINT "rent_payment_is_positive" CHECK ("rent_payments"."amount" > 0)
);
--> statement-breakpoint
ALTER TABLE "rent_payments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"wallet_address" text NOT NULL,
	"full_name" text,
	"document_type" "identity_document",
	"document_number" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_wallet_address_unique" UNIQUE("wallet_address")
);
--> statement-breakpoint
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "claim_evidence" ADD CONSTRAINT "claim_evidence_claim_id_claims_id_fk" FOREIGN KEY ("claim_id") REFERENCES "public"."claims"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "claim_evidence" ADD CONSTRAINT "claim_evidence_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "claims" ADD CONSTRAINT "claims_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "claims" ADD CONSTRAINT "claims_opened_by_users_id_fk" FOREIGN KEY ("opened_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "claims" ADD CONSTRAINT "claims_cited_inventory_item_id_inventory_items_id_fk" FOREIGN KEY ("cited_inventory_item_id") REFERENCES "public"."inventory_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "escrow_events" ADD CONSTRAINT "escrow_events_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_used_by_users_id_fk" FOREIGN KEY ("used_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leases" ADD CONSTRAINT "leases_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leases" ADD CONSTRAINT "leases_host_id_users_id_fk" FOREIGN KEY ("host_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leases" ADD CONSTRAINT "leases_tenant_id_users_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_receipts" ADD CONSTRAINT "payment_receipts_rent_payment_id_rent_payments_id_fk" FOREIGN KEY ("rent_payment_id") REFERENCES "public"."rent_payments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_receipts" ADD CONSTRAINT "payment_receipts_claim_id_claims_id_fk" FOREIGN KEY ("claim_id") REFERENCES "public"."claims"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_receipts" ADD CONSTRAINT "payment_receipts_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_host_id_users_id_fk" FOREIGN KEY ("host_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_photos" ADD CONSTRAINT "property_photos_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ramp_orders" ADD CONSTRAINT "ramp_orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rent_payments" ADD CONSTRAINT "rent_payments_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "claim_evidence_claim_id_index" ON "claim_evidence" USING btree ("claim_id");--> statement-breakpoint
CREATE INDEX "claim_evidence_uploaded_by_index" ON "claim_evidence" USING btree ("uploaded_by");--> statement-breakpoint
CREATE INDEX "claims_lease_id_index" ON "claims" USING btree ("lease_id");--> statement-breakpoint
CREATE INDEX "claims_opened_by_index" ON "claims" USING btree ("opened_by");--> statement-breakpoint
CREATE INDEX "claims_cited_inventory_item_id_index" ON "claims" USING btree ("cited_inventory_item_id");--> statement-breakpoint
CREATE INDEX "escrow_events_lease_id_index" ON "escrow_events" USING btree ("lease_id");--> statement-breakpoint
CREATE INDEX "inventory_items_lease_id_index" ON "inventory_items" USING btree ("lease_id");--> statement-breakpoint
CREATE INDEX "inventory_items_uploaded_by_index" ON "inventory_items" USING btree ("uploaded_by");--> statement-breakpoint
CREATE INDEX "invitations_lease_id_index" ON "invitations" USING btree ("lease_id");--> statement-breakpoint
CREATE INDEX "invitations_used_by_index" ON "invitations" USING btree ("used_by");--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_invitation_per_lease" ON "invitations" USING btree ("lease_id") WHERE "invitations"."used_at" is null and "invitations"."revoked_at" is null;--> statement-breakpoint
CREATE INDEX "leases_host_id_index" ON "leases" USING btree ("host_id");--> statement-breakpoint
CREATE INDEX "leases_tenant_id_index" ON "leases" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "leases_property_id_index" ON "leases" USING btree ("property_id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_lease_per_property" ON "leases" USING btree ("property_id") WHERE "leases"."status" not in ('liberado', 'cancelado');--> statement-breakpoint
CREATE INDEX "payment_receipts_rent_payment_id_index" ON "payment_receipts" USING btree ("rent_payment_id");--> statement-breakpoint
CREATE INDEX "payment_receipts_claim_id_index" ON "payment_receipts" USING btree ("claim_id");--> statement-breakpoint
CREATE INDEX "payment_receipts_uploaded_by_index" ON "payment_receipts" USING btree ("uploaded_by");--> statement-breakpoint
CREATE INDEX "properties_host_id_index" ON "properties" USING btree ("host_id");--> statement-breakpoint
CREATE INDEX "property_photos_property_id_index" ON "property_photos" USING btree ("property_id");--> statement-breakpoint
CREATE INDEX "ramp_orders_user_id_index" ON "ramp_orders" USING btree ("user_id");