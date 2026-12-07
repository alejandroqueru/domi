CREATE TYPE "public"."pending_transaction_kind" AS ENUM('propose_lease', 'accept_lease', 'fund_escrow');--> statement-breakpoint
CREATE TABLE "pending_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lease_id" uuid NOT NULL,
	"signer_id" uuid NOT NULL,
	"kind" "pending_transaction_kind" NOT NULL,
	"unsigned_xdr" text NOT NULL,
	"tx_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pending_transactions_tx_hash_unique" UNIQUE("tx_hash"),
	CONSTRAINT "tx_hash_is_hex" CHECK ("pending_transactions"."tx_hash" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
ALTER TABLE "pending_transactions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "leases" ADD COLUMN "chain_proposed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "leases" ADD COLUMN "chain_agreed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pending_transactions" ADD CONSTRAINT "pending_transactions_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pending_transactions" ADD CONSTRAINT "pending_transactions_signer_id_users_id_fk" FOREIGN KEY ("signer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pending_transactions_lease_id_index" ON "pending_transactions" USING btree ("lease_id");--> statement-breakpoint
CREATE INDEX "pending_transactions_signer_id_index" ON "pending_transactions" USING btree ("signer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_transaction_per_lease_kind" ON "pending_transactions" USING btree ("lease_id","kind") WHERE "pending_transactions"."submitted_at" is null;