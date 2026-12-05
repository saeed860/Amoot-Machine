-- Rebuild the optional signed-in user attribution field for fresh databases.
-- Session IDs remain anonymous first-party browser identifiers; user_id is nullable.
alter table public.analytics_events
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists analytics_events_user_created_idx
  on public.analytics_events (user_id, created_at desc);

create index if not exists analytics_events_session_created_idx
  on public.analytics_events (session_id, created_at desc);
