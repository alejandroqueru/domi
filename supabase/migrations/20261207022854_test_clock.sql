CREATE TABLE "test_clock" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"offset_ms" bigint DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "single_test_clock" CHECK ("test_clock"."id" = 1),
	CONSTRAINT "offset_is_not_negative" CHECK ("test_clock"."offset_ms" >= 0)
);
--> statement-breakpoint
ALTER TABLE "test_clock" ENABLE ROW LEVEL SECURITY;