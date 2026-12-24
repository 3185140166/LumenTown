CREATE TABLE public_worlds (
  id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
  revision INTEGER NOT NULL DEFAULT 0,
  state_json TEXT NOT NULL,
  last_step_ms INTEGER NOT NULL DEFAULT 0,
  lease_until_ms INTEGER NOT NULL DEFAULT 0,
  lease_token TEXT
);
--> statement-breakpoint
CREATE TABLE public_players (
  user_id TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  state_json TEXT NOT NULL,
  active_at_ms INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX public_players_active_idx ON public_players(active_at_ms);
--> statement-breakpoint
CREATE TABLE model_attempts (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  usage_day TEXT NOT NULL,
  created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX model_attempts_day_user_idx ON model_attempts(usage_day,user_id);
