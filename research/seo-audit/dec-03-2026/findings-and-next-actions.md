# Amoot SEO internal-link audit — corrected findings and next actions
Generated: 2026-12-03
Branch: seo/audit-data-dec-03-20261203-120805

## Live validation completed

1. The live homepage is fetchable and contains ordinary HTML anchors to all 13 category landing pages, including bearings and cooling.
2. The live catalog landing page `/parts/index.html` contains ordinary HTML anchors to all 13 category pages and paginated catalog pages.
3. The live bearings page `/parts/categories/bearings.html` is published, indexable, canonical to itself, and contains 226 product records across 3 pages. Its first page has direct product-page anchors (100 products).
4. The live cooling page `/parts/categories/cooling.html` is published, indexable, canonical to itself, and contains 543 product records across 6 pages. Its first page has direct product-page anchors (100 products).
5. A live product page (`/parts/items/081-3967.html`) contains a contextual link to the bearings category and links to related products.
6. Live `robots.txt` allows all paths (`User-agent: * / Allow: /`) and declares the sitemap. The live sitemap currently lists 9,129 URLs.
7. The live catalog index reports these category sizes: bearings 226; filters 2,162; turbo 316; fuel 539; hydraulic 234; cooling 543; engine internals 661; gaskets/seals 644; electrical 381; fasteners 308; drivetrain 71; undercarriage 266; marine engine 443.

## Important correction to the prior report

The earlier statement that category-page deployment/reachability was unverified is now superseded: these pages are live and linked from the homepage and catalog index. The earlier interpretation of “zero category/guide sources” must also be treated carefully: the 976-row low-inlink cohort only contains products whose measured inbound count is one; it does not describe the source mix for all product pages.

## Confirmed audit result still requiring remediation

The December 3 low-inlink dataset reported 976 product URLs with exactly one inbound internal link, all attributed to catalog pages. The earlier cohort breakdown was 592 bearings, 129 cooling, 37 exhaust, and 218 other. The live category pages prove that category-to-product linking exists for many products, so the next task is not to rebuild all category pages blindly. It is to reconcile the exact 976 SKU cohort against the live generated category assignments and the exact crawl snapshot.

## Build and audit automation

- `.github/workflows/seo-catalog-build.yml` builds pages on main changes to the generator and related inputs, after successful Store API deployment, or by manual dispatch. It runs the generator, image audit, product-page quality audit, then commits generated `parts/` and sitemap output to main.
- `.github/workflows/internal-seo-link-audit.yml` runs on manual dispatch, crawler/workflow pushes to main, and weekly schedule. It uploads reports as a 14-day artifact.
- GitHub Actions history shows an Internal SEO Link Graph Audit run on 2026-12-02T12:07:30Z, before the later live category-page changes on 2026-12-02T20:18:55Z. A post-change Actions audit was not present in the latest 100-run history inspected on 2026-12-03. Therefore, the new live state still needs a fresh, post-publication graph crawl.

## Likely remaining issues to test

1. The 976 low-inlink cohort may include products not assigned to any of the 13 current category profiles, or assigned differently from the broad business grouping used in the CSV summary.
2. The category generator uses exclusive first-match assignment (`assigned` Set). A product is linked to only its first matching category even if it belongs to multiple legitimate technical families. This can suppress useful cross-category links.
3. The generator skips any category profile with fewer than 8 matches; this is safe against thin pages but means small valid groups (including a possible exhaust group) have no dedicated landing page.
4. The low-inlink CSV and the current live category pages are from different snapshots. Do not apply mass-linking until the exact SKU-to-category differences are measured.

## Safe remediation sequence

1. Re-run the internal graph crawl against the current live site and retain the exact `pages.csv`, `links.csv`, and low-inlink CSV from the same run.
2. Join the 976 SKU cohort to current category-page product anchors and product-to-category links.
3. Produce an explicit SKU-level unmatched report with name, source category, description, candidate categories, and confidence.
4. Add only high-confidence missing category assignments; add a dedicated exhaust category only if the SKU set supports a coherent group.
5. Validate the generated HTML and sitemap locally/CI, then review changes in a pull request. Do not merge or deploy without explicit approval.

## Guardrails

- No production database or inventory changes.
- No price, stock, or product-record edits.
- No deployment, merge, or changes to `main`.
- No broad cross-linking without SKU-level classification evidence.

## Targeted code correction prepared

- Opened draft PR [#66 — Separate exhaust parts from turbo category](https://github.com/saeed860/Amoot-Machine/pull/66).
- The generator previously matched the broad word `exhaust` inside the turbo profile and had no dedicated exhaust profile. The patch adds a dedicated exhaust/emissions category before filters and turbo, removes exhaust terms from the turbo matcher, and adds a safety guard against exhaust/fuel false positives in turbo output.
- GitHub Site Integrity check for the corrected PR head commit `d981f1885be6d0c0858233d4b0420359fa413b9c` completed successfully. The PR remains draft and unmerged; no deployment or production change has occurred.
- This is a targeted correction for the exhaust family only. The remaining 976 SKU cohort still requires a fresh crawl and SKU-level reconciliation before any broad category-link expansion.

## Audit measurement correction prepared

- Opened draft PR [#67 — Count sitemap-only pages in internal link audit](https://github.com/saeed860/Amoot-Machine/pull/67).
- The crawler previously discarded outbound links from sitemap-only HTML pages. The patch counts those links in sitewide inlink totals while keeping homepage reachability as a separate field and not recursively crawling those pages.
- The PR also adds a syntax check for the crawler to Site Integrity workflow coverage. It remains draft and unmerged pending CI validation; no production or main-branch changes have occurred.

## Existing parallel SEO fixes found and reconciled

The repository already has three separate draft PRs addressing bearing/cooling classification gaps; these were created by the parallel Amoot workstream and should not be duplicated:

- [PR #63 — Expand bearing category coverage for SKF and Timken](https://github.com/saeed860/Amoot-Machine/pull/63): prepares a 723-product bearings category across 8 pages, including 497 additional SKF/Timken records; CI run succeeded. Not merged/deployed.
- [PR #64 — Fix Persian bearing category links on product pages](https://github.com/saeed860/Amoot-Machine/pull/64): recognizes Persian bearing labels in the category field; CI run succeeded. Not merged/deployed.
- [PR #65 — Recognize Persian cooling category labels](https://github.com/saeed860/Amoot-Machine/pull/65): recognizes Persian cooling labels and terms; CI run succeeded. Not merged/deployed.
- [PR #50 — Make the internal crawler resumable](https://github.com/saeed860/Amoot-Machine/pull/50): adds checkpoints and bounded execution for long crawls. It is also still draft.

These changes are complementary to PR #66 (dedicated exhaust category) and PR #67 (sitewide inlink measurement from sitemap-only pages). Keep all as separate reviewable changes; do not merge or deploy automatically.


## Recovered audit artifact — SKU-level confirmation

The uploaded ZIP was reassembled and CRC/hash-verified in GitHub Actions; the extracted CSV artifact was downloaded and analyzed.

- 9,132 pages in the crawl snapshot: 8,898 product, 132 catalog, 75 category, 20 guide, 6 static, 1 home.
- 9,354 category-to-product link edges pointing to 6,794 unique product URLs.
- The 976-product low-inlink cohort has **zero overlap** with those 6,794 category-linked product URLs.
- All 976 source-map rows are classified as `catalog`; sources are paginated catalog pages, not only `/parts/index.html`. The most common source pages were `/parts/index-44.html` (200), `index-43.html` (171), `index-42.html` (136), and `index-45.html` (91).
- Bearing cohort: exactly 592 records, comprising 286 SKF and 306 Timken products.
- Cooling cohort: 129 Caterpillar records.
- Exhaust cohort: 37 Caterpillar records.
- The prior low-inlink group label breakdown sums to 976; remaining 218 records are distributed across smaller categories.

This confirms a true category-link coverage gap in the December 3 crawl snapshot, not merely a report-label issue. The crawler improvement in PR #67 remains useful because sitemap-only pages should contribute outbound edges to sitewide inlink totals, but the recovered CSV shows that all 976 products in this cohort were absent from category-page product targets in that snapshot.

## Consolidated review branch

- Opened draft PR [#68 — Consolidate SEO category coverage and internal-link audit fixes](https://github.com/saeed860/Amoot-Machine/pull/68).
- It consolidates the generated 723-item bearing category pages (from #63), Persian bearing assignment (#64), Persian cooling assignment (#65), dedicated exhaust classification (#66), and sitemap-only outbound-link counting (#67), plus crawler syntax validation.
- Site Integrity CI for PR #68 completed successfully on 2026-12-03T12:49:00Z.
- PR #68 is still draft and unmerged. No production database, inventory, prices, stock, live site, or main branch has been changed.
- The generator has not yet been run against the current live catalog in this PR, so cooling and exhaust category HTML output and exact SKU membership remain to be validated before any merge/deployment. The post-fix live crawl must then confirm that the 976 cohort is reduced as expected.
