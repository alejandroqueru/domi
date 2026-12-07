ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'settle_deposit';--> statement-breakpoint
CREATE TABLE "deposit_settlements" (
	"lease_id" uuid PRIMARY KEY NOT NULL,
	"to_tenant" bigint NOT NULL,
	"to_landlord" bigint NOT NULL,
	"unsigned_xdr" text NOT NULL,
	"tx_hash" text NOT NULL,
	"signed_xdr" text,
	"expires_at" timestamp with time zone NOT NULL,
	"tenant_signed_at" timestamp with time zone,
	"landlord_signed_at" timestamp with time zone,
	"mediation_requested_by" uuid,
	"mediation_requested_at" timestamp with time zone,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "settlement_amounts_are_valid" CHECK ("deposit_settlements"."to_tenant" >= 0 and "deposit_settlements"."to_landlord" >= 0 and "deposit_settlements"."to_tenant" + "deposit_settlements"."to_landlord" > 0),
	CONSTRAINT "settlement_tx_hash_is_hex" CHECK ("deposit_settlements"."tx_hash" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
ALTER TABLE "deposit_settlements" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "deposit_settlements" ADD CONSTRAINT "deposit_settlements_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deposit_settlements" ADD CONSTRAINT "deposit_settlements_mediation_requested_by_users_id_fk" FOREIGN KEY ("mediation_requested_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "deposit_settlements_mediation_requested_by_index" ON "deposit_settlements" USING btree ("mediation_requested_by");