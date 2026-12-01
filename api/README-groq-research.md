# Free Groq research pipeline

This workflow replaces paid crawling services with free HTML search, direct page fetches and Groq analysis.

## Requirements

- Node.js 20+
- `GROQ_API_KEY` in `api/.env` or the shell environment
- No Firecrawl key, paid search API, or database credentials are required

The Groq client defaults to `openai/gpt-oss-120b` and sets Node DNS resolution to IPv6-first, matching the previously verified Amoot environment. Groq's OpenAI-compatible Chat Completions endpoint is used with JSON response mode.

## Single-part pilot

From the `api` directory:

```bash
npm run research:groq -- --sku=195-0329 --name="LINES GP-ENGINE OIL" --pages=8
```

## Checkpointed P1 batch

The default input is `research/image-audit/p1-batch-012.csv`. To process up to 50 products:

```bash
npm run research:groq:batch -- --input=../research/image-audit/p1-batch-012.csv --limit=50 --offset=0 --pages=6
```

The runner processes SKUs sequentially, saves an individual JSON report after each successful product, and updates `manifest.json` after every row. Failed SKUs are recorded and do not stop the remaining batch. Re-run with a later offset to continue a CSV batch.

## Safety and evidence policy

- Search providers: DuckDuckGo HTML and Bing HTML; provider failures are recorded separately.
- Pages are fetched directly with size and time limits. Unsupported content types are skipped.
- Each exact part number must be visible in source evidence before a supplier offer is treated as an exact match.
- Prices, currency, condition, MOQ, region, date, stock, specifications, fitment and image URLs are never inferred when absent.
- Official Caterpillar evidence is kept separate from distributors and marketplaces.
- All output is marked `RESEARCH_ONLY_NOT_IMPORTED`.
- This pipeline has no Supabase or Prisma dependency and never writes to the production catalog.

## Output

Single pilot: `research/groq/pilot-<SKU>.json`

Batch: `research/groq/batches/<batch-name>/<SKU>.json` plus `manifest.json`

## Tests

```bash
npm test
node --check scripts/groq-amoot-pilot.mjs
node --check scripts/groq-amoot-batch.mjs
```
