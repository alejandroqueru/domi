CREATE TYPE "public"."ramp_status" AS ENUM('created', 'waitingPayment', 'pending', 'waitingAuthorization', 'completed', 'failed');--> statement-breakpoint
ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'convert_to_usdc';--> statement-breakpoint
ALTER TABLE "ramp_orders" ALTER COLUMN "status" SET DEFAULT 'created'::"public"."ramp_status";--> statement-breakpoint
ALTER TABLE "ramp_orders" ALTER COLUMN "status" SET DATA TYPE "public"."ramp_status" USING "status"::"public"."ramp_status";--> statement-breakpoint
ALTER TABLE "ramp_orders" ADD COLUMN "lease_id" uuid;--> statement-breakpoint
ALTER TABLE "ramp_orders" ADD COLUMN "wallet_address" text NOT NULL;--> statement-breakpoint
ALTER TABLE "ramp_orders" ADD COLUMN "currency_code" text NOT NULL;--> statement-breakpoint
ALTER TABLE "ramp_orders" ADD COLUMN "crypto_tx_hash" text;--> statement-breakpoint
ALTER TABLE "ramp_orders" ADD CONSTRAINT "ramp_orders_lease_id_leases_id_fk" FOREIGN KEY ("lease_id") REFERENCES "public"."leases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ramp_orders_lease_id_index" ON "ramp_orders" USING btree ("lease_id");--> statement-breakpoint
ALTER TABLE "ramp_orders" ADD CONSTRAINT "fiat_is_positive" CHECK ("ramp_orders"."fiat_amount" > 0);