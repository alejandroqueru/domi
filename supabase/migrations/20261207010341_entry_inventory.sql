ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'deliver_keys';--> statement-breakpoint
ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'confirm_entry';--> statement-breakpoint
ALTER TABLE "leases" ADD COLUMN "entry_inventory_hash" text;