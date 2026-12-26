ALTER TYPE "public"."meeting_status" ADD VALUE 'failed';--> statement-breakpoint
ALTER TABLE "meetings" ADD COLUMN "processing_started_at" timestamp;