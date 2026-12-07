CREATE TYPE "public"."claim_favor" AS ENUM('tenant', 'landlord');--> statement-breakpoint
ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'anchor_claim';--> statement-breakpoint
ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'decide_claim';--> statement-breakpoint
ALTER TABLE "claims" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "claims" ADD COLUMN "decided_for" "claim_favor";