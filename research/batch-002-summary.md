# Batch 002 — 200 active Amoot SKUs (records 101–300)

Generated: 2026-11-29  
Selection: `public.products`, `status = ACTIVE`, ordered by SKU ascending, `OFFSET 100 LIMIT 200`.

## Completion audit

| Check | Result |
|---|---:|
| Selected records | 200 |
| Unique SKUs | 200 |
| Matching `part_catalog` records | 0 |
| Records with a source URL | 200 |
| Official Cat Parts Store primary URLs | 164 |
| Official Cat product pages live-scraped and title-matched in this run | 32 |
| Records with non-empty specifications | 192 |
| Records with compatible/engine model references | 186 |
| Records with an image URL | 175 |
| Existing USD price values | 74 |
| Existing IRR price values | 0 |
| Positive stock | 0 |

## Verification labels

- `REFERENCE`: 137
- `NEEDS_SERIAL_CHECK`: 63

## Source review

The 164 official Cat URLs were preserved from the existing catalog evidence. 32 of those pages were independently fetched from Cat Parts Store during this run; exact SKU/title matches and Cat image URLs were captured in the evidence file. The remaining 36 records retain their existing third-party/manual or technical-document references; they are not relabeled as OEM-confirmed.

## Data-quality boundaries

- Existing USD prices are database values and were not revalidated as live quotes during this research pass. No IRR prices were found.
- No positive stock was found among the 200 selected products.
- `REFERENCE` and `NEEDS_SERIAL_CHECK` remain unchanged; neither is promoted to confirmed machine fitment.
- Missing specifications, model references or images remain missing. No substitute image or guessed compatibility was inserted.
- No product, price, stock, fitment or catalog row was changed in Supabase. This is a research/evidence batch only.

## Artifacts

- `research/input-batch-002.json`: selected 200-product input snapshot.
- `research/batch-002-evidence.json`: full 200-row evidence audit and direct Cat page checks.
