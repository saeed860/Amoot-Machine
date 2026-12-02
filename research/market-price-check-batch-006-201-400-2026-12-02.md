# Market price research — batch 006, rows 201–400

- Research date: 2026-12-02
- Source list: `research/input-batch-006.json`
- Scope: rows 201–400 (200 unique SKUs); exact-part-number searches issued in 10 groups of 20.
- Status: market evidence snapshot only. No Supabase production rows were changed. Do not treat this file as a database import.
- Pricing rule: candidate USD reference × 1.65 for Amoot's internal calculated price. Do not convert EUR/GBP without a separately verified exchange rate.
- Condition and brand class must remain separate: Genuine Cat, Cat Reman, aftermarket, used/open-box.

## Price candidates (not yet approved for production)

| SKU | Observed seller price | Condition / source notes | USD × 1.65 |
|---|---:|---|---:|
| 457-6112 | USD 140.93 | HeavyDutyPros listing: Caterpillar turbocharger gasket set. Separate WST listing marks supply discontinued and quote-only; verify exact brand/condition before approval. | USD 232.53 |
| 457-6719 | USD 71.02 | HeavyDutyPros listing: Caterpillar turbocharger gasket set. Seller/condition confirmation required. | USD 117.18 |
| 458-0125 | EUR 333.70 | Conso-Shop states Genuine and in stock; Motortec separately lists EUR 301.78 incl. VAT. Confirm exact kit contents and shipping. | — |
| 460-8213 | GBP 665.23 ex VAT | KMP branded replacement injector; low stock; 18-month warranty. Not Genuine Cat. | — |
| 460-8463 | USD 85.99 | eBay seller FOFOPARTS, China; new aftermarket listing; cross-reference to Perkins 4906245 and Cat 460-8463 needs fitment confirmation. | USD 141.88 |
| 463-3903 | USD 193.99 | Blumaq connecting-rod bearing for Caterpillar applications; aftermarket, limited availability. | USD 320.08 |
| 465-6505 | EUR 218.12 ex VAT | Thoben GmbH; Caterpillar listing, medium availability, stated 3–5 working days. | — |
| 484-0483 | EUR 4,070.60 | Baumashop24 says Original Caterpillar but currently unavailable; reference only, not a live offer. | — |

## Do not approve without further verification

- 458-7750: Conso-Shop lists EUR 19,477.30, but its title says “Afficheur CAT” while Cat identifies 458-7750 as a DCU 410E Electronic Controller. Treat as a possible product-description mismatch; exclude from pricing until seller confirms.
- 457-9635: Cat Parts Store marks this track roller group discontinued; request replacement part number from dealer.
- 457-6112: WSTPARTS marks it discontinued/quote-only. The separate HeavyDutyPros price is a market lead, not proof of current stock or Genuine Cat condition.
- 460-8463: eBay listing identifies an aftermarket FOFOPARTS item and has a cross-reference/fitment mismatch risk.
- 460-8213 and 463-3903 are aftermarket prices and must not be represented as Genuine Cat prices.

## Official catalog checks

The exact Cat part pages were found for most of the searched SKUs. The official Cat pages commonly require dealer login for customer pricing, or provide fitment/specifications without a public price. A verified Cat catalog description is not evidence of current stock or a live supplier quote.

## Sources

- HeavyDutyPros list: https://www.heavydutypros.com/newcat-engine-parts.aspx?page=24
- WSTPARTS 457-6112: https://www.wstparts.com/products/lgzb/
- Conso-Shop 458-0125: https://conso-shop.com/en/breather-filters-caterpillar/3115-458-0125-breather-filter.html
- Motortec 458-0125: https://motortecpower.com/product/ccv-filter-458-0125/
- KMP 460-8213: https://storeuk.kmpbrand.com/products/injector-460-8213-caterpillar.html
- eBay 460-8463: https://www.ebay.com/itm/157003358201
- FinditParts / Blumaq 463-3903: https://www.finditparts.com/products/19814609/blumaq-463-3903
- Thoben 465-6505: https://thoben-gmbh.de/98610-4656505-caterpillar-hydraulikfilter-465-6505.html
- Baumashop24 484-0483: https://www.baumashop24.com/products/caterpillar-4840483

