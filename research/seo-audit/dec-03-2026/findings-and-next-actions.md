# Amoot SEO internal-link audit — findings and next actions
Generated: 2026-12-03

## Confirmed findings

1. The December 3 low-inlink audit reported 976 product URLs with exactly one inbound internal link; the source was a catalog page. The prior audit summary identified 592 bearing products, 129 cooling products, and 37 exhaust products in this low-inlink cohort.
2. The separate product-page quality summary is not an inbound-link audit. It reports outbound/page-level properties: 7,906 pages with related-product links, 6,794 with category links, and 2,435 with engine-guide links. These numbers do not contradict low inbound-link counts.
3. `scripts/build-seo-catalog.mjs` already defines category landing pages and product-to-category links. Category pages link to up to 100 product URLs per page and paginate. The builder also inserts a contextual category link into each assigned product page.
4. The crawler `scripts/crawl-internal-seo-graph.mjs` counts inbound links only from pages discovered and processed in the homepage-reachable crawl. Sitemap-only pages are fetched for status but their outbound links are deliberately not followed. Thus, a category page that exists in the sitemap but is not reachable from homepage-linked pages will not contribute its product links to inbound counts.
5. The live site could not be fetched through the available page reader during this review. Therefore, the deployment and crawl visibility of the category pages remain unverified.

## Most likely explanation to test

The category-link builder may exist in the repository, while the corresponding generated category pages were not yet deployed or were not reachable to the crawler at the time of the December 3 crawl. A second possibility is that crawler coverage was incomplete or the links were emitted only after the audit snapshot.

## Safe validation sequence

1. Check whether these URLs return HTTP 200 on the live site:
   - `/parts/categories/bearings.html`
   - `/parts/categories/cooling.html`
   - `/parts/categories/filters.html`
2. Inspect their HTML for direct anchors to representative product URLs.
3. Check that the category pages are linked from `/parts/index.html` and are included in the live sitemap.
4. Re-run the internal-link graph crawl after the deployed HTML is confirmed.
5. Compare inbound-source-type counts for product URLs before deciding which links need changing.

## Implementation priorities after validation

- Bearings (592 low-inlink products): highest priority; verify the 100-item pagination and ensure every relevant product is linked from an indexable category page.
- Cooling (129): validate product assignment and the cooling category page.
- Exhaust (37): the current profile list does not show a dedicated exhaust landing page; assess whether a narrowly defined exhaust category is warranted, without mixing turbocharger or unrelated engine parts.
- Remaining cohort (218): group by exact technical families and only add category links when classification confidence is adequate.

## Guardrails

- No production database or inventory changes.
- No price, stock, or product record edits.
- No deployment, merge, or changes to `main`.
- Do not mass-link unrelated products. Validate SKU-to-category assignment before generating links.
