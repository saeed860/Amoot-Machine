# Batch 004 — 1,000 active product references

- Generated: 2026-11-29
- Selection: `public.products` status ACTIVE, SKU ASC, OFFSET 1300 LIMIT 1000
- Records: 1000
- Unique SKUs: 1000
- Overlap with first 1,300 active products: 0
- Existing source URLs: 1000
- Existing image URLs: 225
- Existing USD price fields: 12
- Existing IRR price fields: 0
- Technical specifications populated: 890
- Model/fitment data populated: 867
- Positive stock: 0

## Market research status

Exact-SKU live price and image verification from Chinese, Russian, US and European suppliers is a separate task. Existing database prices are not treated as current supplier quotes. No unverified price, image or stock data is written to production.

## Limitations

This is a source/evidence snapshot. Firecrawl live enrichment could not be completed in this pass because the connected account reported exhausted credits. Retry supplier-page enrichment after credits refresh. No Supabase catalog rows were modified.
