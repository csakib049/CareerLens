ALTER TABLE "jobs" ADD COLUMN "duplicate_of" uuid;--> statement-breakpoint
CREATE INDEX "jobs_duplicate_of_idx" ON "jobs" USING btree ("duplicate_of");