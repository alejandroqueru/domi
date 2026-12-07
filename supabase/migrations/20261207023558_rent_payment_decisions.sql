ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'decide_rent';--> statement-breakpoint
ALTER TABLE "rent_payments" ADD COLUMN "decision_requested_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "rent_payments" ADD COLUMN "rejected_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "rent_payments" ADD COLUMN "decision_summary" text;--> statement-breakpoint
ALTER TABLE "rent_payments" ADD COLUMN "reason_hash" text;