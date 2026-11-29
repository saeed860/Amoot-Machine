# Batch 001 — First 100 active Amoot SKUs

Generated: 2026-11-29  
Selection: `public.products`, `status = ACTIVE`, ordered by SKU ascending, first 100 rows.

## Completion audit

| Check | Result |
|---|---:|
| Selected records | 100 |
| Unique SKUs | 100 |
| Matching catalog evidence rows | 100 |
| Primary manufacturer source URLs | 100 official Cat Parts Store URLs |
| Records with a non-empty specifications object | 100 |
| Records with compatible/engine model arrays | 68 |
| Records with an image URL | 66 |
| Existing USD price values | 46 |
| Existing IRR price values | 0 |
| Positive stock | 0 |
| Verification status: REFERENCE | 88 |
| Verification status: NEEDS_SERIAL_CHECK | 12 |

## Additional source verification in this run

Directly scraped the following official Cat product pages and recorded them as the primary manufacturer source in the research artifact:

- [033-6031](https://parts.cat.com/en/catcorp/product/033-6031)
- [099-6145](https://parts.cat.com/en/catcorp/product/099-6145)
- [0R-0805](https://parts.cat.com/en/catcorp/product/0R-0805)
- [0R-2235](https://parts.cat.com/en/catcorp/product/0R-2235)
- [0R-3270](https://parts.cat.com/en/catcorp/product/0R-3270)

Also scraped the official Cat Hardware, Seals & Consumables category page, which directly lists product data for the first group of 000-series SKUs.

## Data-quality boundaries

- The 46 USD values are existing database values, not live price quotes revalidated in this batch. No IRR prices were found.
- Zero stock was found for all 100 selected products; none should be presented as immediately available.
- `REFERENCE` and `NEEDS_SERIAL_CHECK` are preserved. The latter is not fitment-confirmed; equipment serial/arrangement verification remains necessary.
- Image URLs are preserved as evidence only. The 34 products without an image remain image-pending; no image was guessed or borrowed from another SKU.
- No product, price, stock, fitment, or catalog row was changed in Supabase. This batch is a research/evidence artifact awaiting approval for any import or source-field update.

## Artifacts

- `input-batch-001.json`: immutable input snapshot of the selected 100 active products.
- `batch-001-evidence.json`: 100-row evidence audit, source URLs, catalog specifications, model references, images, prices as currently stored, and verification labels.
