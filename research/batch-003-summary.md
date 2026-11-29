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


## Regional market evidence (sample only)

A separate file, [batch-003-market-evidence.json](./batch-003-market-evidence.json), records exact-SKU examples from China, Russia, US and European-facing sources. Exact matches found include 10R-2772 and 10R-3261. Important distinctions: the Chinese Ecer listing for 10R-2772 shows US$400–550 but has an origin claim that conflicts with the Chinese supplier identity; FuelParts Russia marks 10R-2772 in stock but requires a quote; the US 10R-3261 reman listing shows US$450 including a US$200 core charge and is dated 2025-04-15; a German-language Fab Heavy Parts page lists EUR 622.95 but marks the item unavailable and identifies a Hong Kong headquarters. A UK eBay listing for 10R-2772 is seller-located in China, not an EU-origin supplier.

These are market reference observations, not current approved Amoot selling prices. No price, image, stock or catalog values were written back to Supabase. Exact live price/image enrichment across all 1,000 SKUs remains incomplete; Firecrawl connected-app credits were exhausted during the regional batch search.
