ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'pay_rent';--> statement-breakpoint
ALTER TYPE "public"."pending_transaction_kind" ADD VALUE 'confirm_rent';--> statement-breakpoint
ALTER TABLE "rent_payments" ALTER COLUMN "method" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."rent_method";--> statement-breakpoint
CREATE TYPE "public"."rent_method" AS ENUM('usdc', 'xlm', 'sinpe');--> statement-breakpoint
ALTER TABLE "rent_payments" ALTER COLUMN "method" SET DATA TYPE "public"."rent_method" USING "method"::"public"."rent_method";--> statement-breakpoint
ALTER TABLE "pending_transactions" ADD COLUMN "rent_month" text;