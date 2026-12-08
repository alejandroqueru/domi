CREATE TYPE "public"."user_role" AS ENUM('host', 'tenant');--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" "user_role";