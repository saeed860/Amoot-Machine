# Batch 003 — 1,000 active product references

- Generated: 2026-11-29
- Selection: `public.products` where status=ACTIVE, ordered by SKU ASC, OFFSET 300 LIMIT 1000 (items 301–1300 in the current active-product ordering)
- Records: 1000
- Unique SKUs: 1000
- Overlap with batches 001–002: 0
- Matching source URL: 1000
- Existing product/catalog image URL: 508
- Existing USD price field populated: 121
- Existing IRR price field populated: 0
- Technical specifications populated: 930
- Machine/engine/compatible model data present: 863
- Positive stock: 0

## Source coverage plan

The evidence workflow will check exact part numbers against Chinese, Russian, US and European supplier catalogs. A source listing is attached to a SKU only when the exact part number is visible on the page. Prices shown as ranges, quote-only, or unavailable are not converted into invented single prices. Existing database prices are retained as historical database fields and are not represented as live quotes.

## Limitations

This is a research snapshot, not a price/stock update. No Supabase rows were changed. Product fitment still requires exact machine/engine serial and arrangement confirmation where indicated. Image URLs are source URLs already attached to the product/catalog records; they are not necessarily newly sourced marketplace photos.
