# Amoot SEO internal-link audit — final preview validation
Generated: 2026-12-03
Audit branch: seo/audit-data-dec-03-20261203-120805
Remediation PR: https://github.com/saeed860/Amoot-Machine/pull/68
Remediation branch: seo/consolidated-internal-link-remediation-2026-12-03

## Live-site facts

1. The live homepage and `/parts/index.html` expose ordinary HTML links to the existing category landing pages.
2. Live bearings and cooling category pages are published, indexable, canonical to themselves, and contain direct product links.
3. Live `robots.txt` allows crawling and declares the sitemap.
4. The earlier live snapshot therefore did not have a deployment/reachability failure for all category pages. The main defect was incomplete SKU assignment to category landing pages, compounded by the old crawler's treatment of sitemap-only pages.

## Snapshot reconciliation

- The recovered crawler run artifact contains 9,132 audited URLs and 6,794 unique product targets from category pages. Its `low-inlinks.csv` contains 974 rows.
- The separately supplied December 3 product-group cohort contains 976 target product URLs. These are different snapshots/artifacts; do not silently treat 974 and 976 as the same dataset.
- The 976-row cohort breakdown is: 592 bearings, 129 cooling, 37 exhaust, and 218 other technical groups.
- The category-coverage workflow compared this exact 976-row cohort against generated category HTML.

## Root causes confirmed

1. SKF/TIMKEN bearing SKUs were not consistently recognized by the old bearings matcher when the product title/category omitted the literal word “bearing”.
2. Persian technical group labels and names for cooling, fuel, filters, lubrication, electrical, drivetrain and other systems were not consistently recognized.
3. Exhaust/emissions parts had no dedicated profile and some were captured by the turbo/aftertreatment matcher.
4. Several smaller source technical groups had no suitable landing page.
5. The old crawler counted links from homepage-reachable pages but did not count outbound links found on sitemap-only HTML pages. It therefore understated inbound edges for pages discoverable through the sitemap but not through the homepage link graph.

## Implemented in draft PR #68

- Explicit SKF/TIMKEN bearing SKU matching.
- Expanded Persian/English category matching for cooling, filters, fuel, engine components, lubrication-related items, electrical, drivetrain, fasteners and service tools.
- Dedicated exhaust/emissions category; removed exhaust from turbo matching and added a turbo false-positive guard.
- Additional curated categories and dynamic landing pages for source technical groups with sufficient product depth.
- Generated category-to-product links and reciprocal product-to-category links.
- Crawler now counts outbound links from fetched sitemap-only HTML pages while keeping homepage reachability as a separate metric.
- Crawler summary now reports sitemap-only candidates and outbound link edges.
- A preview-only GitHub Actions workflow generates catalog output on the PR branch; it does not write to `main` or deploy.
- A bidirectional coverage gate compares every URL in the 976-row cohort against both category HTML and product HTML.

## Verified generated-preview results

<badge color="success">976 / 976 complete in preview</badge>

| Validation | Result |
|---|---:|
| Cohort products linked from a category page | 976 / 976 |
| Cohort product pages linking back to a category | 976 / 976 |
| Bearings | 592 / 592 |
| Cooling | 129 / 129 |
| Exhaust | 37 / 37 |
| Unique product URLs linked from category pages | 8,812 |
| Missing category-to-product links | 0 |
| Missing product-to-category links | 0 |

Generated preview inventory:
- 8,977 product pages.
- 104 category HTML pages across 27 category groups.
- 88 series pages.
- 79 new product-page URLs.
- No existing product-page URL was deleted.

CI:
- Site Integrity passed.
- Bidirectional SEO Category Coverage Check passed, including the zero-missing gate.
- The coverage artifact is named `amoot-seo-category-coverage-dec-03`; the final verified summary is 976/976 in both directions.

## Remaining rollout step — production not changed

PR #68 remains a draft and is not merged. No deployment has been performed. No database, inventory, price, stock, or product-record edits were made. Generated HTML and sitemap changes are confined to the PR branch.

After explicit approval to merge/deploy, run the live internal SEO graph audit again and verify that the 976-row cohort no longer appears in the low-inlink set. The generated preview proves the proposed HTML graph is complete; it does not claim that production has already changed.
