CREATE TABLE "ingestion_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"status" text DEFAULT 'running' NOT NULL,
	"jobs_fetched" integer DEFAULT 0 NOT NULL,
	"jobs_saved" integer DEFAULT 0 NOT NULL,
	"jobs_skipped" integer DEFAULT 0 NOT NULL,
	"error" text
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" text NOT NULL,
	"source_job_id" text NOT NULL,
	"title" text NOT NULL,
	"company" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"country" text,
	"is_remote" boolean DEFAULT false NOT NULL,
	"remote_scope" text DEFAULT 'unknown' NOT NULL,
	"experience_level" text DEFAULT 'unknown' NOT NULL,
	"level_confidence" text DEFAULT 'low' NOT NULL,
	"job_type" text DEFAULT 'other' NOT NULL,
	"skills" text[] DEFAULT '{}' NOT NULL,
	"salary_min" integer,
	"salary_max" integer,
	"salary_currency" text,
	"apply_url" text NOT NULL,
	"apply_domain" text DEFAULT '' NOT NULL,
	"alternative_sources" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"posted_at" timestamp with time zone,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_checked_at" timestamp with time zone,
	"missed_runs" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"dedupe_hash" text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "jobs_source_unique" ON "jobs" USING btree ("source","source_job_id");--> statement-breakpoint
CREATE INDEX "jobs_experience_level_idx" ON "jobs" USING btree ("experience_level");--> statement-breakpoint
CREATE INDEX "jobs_is_remote_idx" ON "jobs" USING btree ("is_remote");--> statement-breakpoint
CREATE INDEX "jobs_posted_at_idx" ON "jobs" USING btree ("posted_at");--> statement-breakpoint
CREATE INDEX "jobs_status_idx" ON "jobs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "jobs_dedupe_hash_idx" ON "jobs" USING btree ("dedupe_hash");