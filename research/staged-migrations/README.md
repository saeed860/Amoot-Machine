# Staged database changes — not production migrations

The SQL files in this folder were explicitly marked by their authors as staged and not approved for production application. They are kept for review, but are intentionally outside `supabase/migrations/` so `supabase db push` cannot execute them automatically.

Before promotion, review the exact product rows and source evidence, then move an approved migration back into `supabase/migrations/` with a new unique version.
