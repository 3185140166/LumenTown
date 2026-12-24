ALTER TABLE public_worlds ADD COLUMN last_plan_ms INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE towns ADD COLUMN last_plan_ms INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE towns ADD COLUMN last_step_ms INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE towns ADD COLUMN lease_until_ms INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE towns ADD COLUMN lease_token TEXT;
