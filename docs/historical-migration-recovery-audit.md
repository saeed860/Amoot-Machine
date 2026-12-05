# Historical migration recovery audit

Status date: 2026-12-05

This document records the nine historical migration files that were restored as no-op markers during PR #227. The linked production Supabase project records all nine versions as applied. Their original SQL is not present in the repository history available at the time of this audit.

**Safety rule:** do not replace these markers with guessed SQL under the same versions, do not mark the production migrations reverted, and do not run recovery/snapshot operations against production as part of a normal deploy. Reconstruct bootstrap behavior in a separate reviewed migration plan.

## Audit results

| Version | Current file | What production inspection confirms | Recovery status |
|---|---|---|---|
| 20261128131740 | `visitor_identity_tracking` | `public.analytics_events` has `session_id` and nullable `user_id`; indexes `analytics_events_user_created_idx` and `analytics_events_session_created_idx` exist. No explicit `visitor_id` column or visitor-named relation was found. | Partial evidence only; original operation unknown. |
| 20261201121110 | `add_product_image_gallery` | `public.products.image_gallery` exists as `text[] NOT NULL DEFAULT '{}'`; legacy `image_url` remains. | Current schema effect is known; original SQL text not recovered. |
| 20261202131838 | `create_private_recovery_snapshot_20261202` | `recovery_private` schema and dated snapshot relations exist, including `snapshot_manifest_20261202`. | Production-data backup operation; do not replay as a bootstrap migration. |
| 20261202132142 | `extend_recovery_snapshots_catalog_related_20261202` | Snapshot relations exist for catalog and related public tables. | Production-data backup operation; do not replay. |
| 20261202132357 | `stage_source_url_recovery_candidates_20261202` | `recovery_private.source_url_recovery_candidates_20261202` exists. | Staging/recovery data operation; do not replay. |
| 20261202132622 | `snapshot_remaining_public_tables_20261202` | Dated snapshots exist for remaining public relations inspected, including analytics, profiles, quotes, inventory and catalog tables. | Production-data backup operation; do not replay. |
| 20261202170245 | `create_post_recovery_checkpoint_20261202` | `products_recovery_checkpoint_20261202` and `part_catalog_recovery_checkpoint_20261202` exist. | Production-data checkpoint; do not replay. |
| 20261202192152 | `fix_quotes_admin_read_and_customer_insert_privileges` | `quotes` grants include SELECT/INSERT for authenticated and INSERT for anon. Live policies allow customers/admins to SELECT and anon/authenticated to INSERT only with null or own `user_id`. | Live behavior is observable; original SQL/order not recovered. |
| 20261202192244 | `consolidate_quotes_select_rls_policy` | One SELECT policy named `customers and admins read quotes` remains, with own-user or active ADMIN access. | Live policy is observable; original SQL text not recovered. |

## Bootstrap guidance

1. Reconstruct the analytics identity feature from the application code and product requirements before adding any visitor identifier. The live schema currently proves session/user attribution, not an anonymous persistent visitor identity.
2. For product gallery support, a fresh-project migration may add `image_gallery text[] NOT NULL DEFAULT '{}'` after confirming the base products table and application expectations. Do not re-run it on the linked production project.
3. Treat the five recovery/checkpoint migrations as operational snapshots of production data, not schema bootstrap. Their copied rows and recovery contents must not be recreated from guesses or committed to source control.
4. For quotes, derive a fresh-project policy/grant migration from the currently verified policy expressions and least-privilege grants, then validate anon insert, customer own-row read, and active-admin read in an isolated test project.
5. Keep all nine current marker versions unchanged in the production migration ledger. Any future bootstrap reconstruction must use a separate, new migration version and must not impersonate a previously applied migration.

## Evidence and limitations

- Production inspection was read-only.
- No production DDL, data mutation, migration push, or policy change was performed during this audit.
- PR #227 aligned the local migration ledger with the remote ledger; it did not recover the missing historical SQL.
- The two other no-op compatibility placeholders (`202611230005` and `202611232550`) are separate historical ledger compatibility files and are not part of these nine markers.
