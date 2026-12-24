CREATE TABLE public_messages (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  public_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('message','wave')),
  text TEXT NOT NULL,
  created_at_ms INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX public_messages_user_time_idx ON public_messages(user_id,created_at_ms);
--> statement-breakpoint
CREATE INDEX public_messages_time_idx ON public_messages(created_at_ms);
