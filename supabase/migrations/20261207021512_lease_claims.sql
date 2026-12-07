ALTER TABLE "claim_evidence" ADD COLUMN "is_invoice" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "claims" ADD COLUMN "rent_month" text;--> statement-breakpoint
ALTER TABLE "pending_transactions" ADD COLUMN "claim_id" uuid;--> statement-breakpoint
ALTER TABLE "pending_transactions" ADD CONSTRAINT "pending_transactions_claim_id_claims_id_fk" FOREIGN KEY ("claim_id") REFERENCES "public"."claims"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_late_fee_claim_per_month" ON "claims" USING btree ("lease_id","rent_month") WHERE "claims"."rent_month" is not null;--> statement-breakpoint
CREATE INDEX "pending_transactions_claim_id_index" ON "pending_transactions" USING btree ("claim_id");