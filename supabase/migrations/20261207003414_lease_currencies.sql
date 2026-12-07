ALTER TABLE "leases" ALTER COLUMN "currency" SET DATA TYPE text;--> statement-breakpoint
UPDATE "leases" SET "currency" = 'USDC' WHERE "currency" IN ('USD', 'CRC');--> statement-breakpoint
DROP TYPE "public"."currency";--> statement-breakpoint
CREATE TYPE "public"."currency" AS ENUM('USDC', 'XLM');--> statement-breakpoint
ALTER TABLE "leases" ALTER COLUMN "currency" SET DATA TYPE "public"."currency" USING "currency"::"public"."currency";