# Timken official family-image policy

- Exact-SKU manufacturer images have priority and use `VERIFIED_EXACT_SKU`.
- Official manufacturer family illustrations may be used only when the part is independently classified into the same bearing family and construction. Mark them `FAMILY_REPRESENTATIVE` and display **تصویر رسمی نمونه خانواده**.
- A family image is illustrative, not an exact part photograph. Never infer dimensions, cage material, seals, fitment, condition, stock, or interchangeability from it.
- Do not cross-apply between tapered, spherical, cylindrical, deep-groove, sealed/open, cage-material, or mounted-unit families.
- For mounted bearings, distinguish UCP pillow blocks, UCF four-bolt square flanges, UCFL two-bolt oval flanges, and UCT take-up units. Never reuse an image across these housing types.
- Only reachable official manufacturer-domain assets are eligible. Supplier photos, unrelated thumbnails, and broken URLs are excluded.
- Exact-SKU evidence may replace a family illustration only after review; never overwrite an existing non-empty image URL automatically.

## Initial Timken asset allowlist

| Asset | Family |
|---|---|
| `Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg` | Single-row tapered roller bearing TS |
| `timken-ETP-cylindrical-roller-bearing-with-polymer-cage-NU216ETPC3-facing-left.jpg` | ETP polymer-cage cylindrical roller bearing |
| `Single-Row-CRB-EJ-Steel-Cage-Product-Image.jpg` | EJ steel-cage cylindrical roller bearing |
| `Timken_BB_DGBB_6000_open_6315-C3_Z17-A.jpg` | Open deep-groove ball bearing |
| `Timken_BB_DGBB_6000_2RS_6205-2RS_Z17-A.jpg` | Sealed deep-groove ball bearing |
| `Timken_SRB_Steel-EJW33.jpg` | Steel-cage spherical roller bearing EJW33 |
| `Timken_SRB_Brass-EMW33.jpg` | Brass-cage spherical roller bearing EMW33 |
| `Housed_Unit_U-Series_UCT305.JPG` | UCT take-up mounted bearing unit |
| `UCP.jpg` | UCP 200 two-bolt pillow-block mounted bearing unit |
| `Housed_Unit_U-Series_UCF305.JPG` | UCF 200 four-bolt square-flange mounted bearing unit |
| `Housed_Unit_U-Series_UCFL305.JPG` | UCFL 200 two-bolt oval-flange mounted bearing unit |

## Recorded migrations

- `20261205130000_add_timken_family_image_metadata.sql` annotates rows already using the initial Timken asset URLs.
- `20261205150000_add_timken_ucp_pillow_block_image_metadata.sql` annotates the existing `TIMKEN-UCP205` row only when its image URL is exactly the official `UCP.jpg` asset.
- `20261205153000_replace_timken_302_series_generic_image.sql` replaces one reused Timken news image on 15 specifically named 302-series SKUs with the official TS family image and records family-level provenance.
- `20261205160000_replace_timken_mounted_unit_family_images.sql` replaces third-party generic images only on eight UCP and five UCF SKUs with the corresponding official Timken family assets.
- `20261205161000_replace_timken_ucfl_family_images.sql` replaces the same reused third-party image on eight UCFL SKUs with the official UCFL two-bolt oval-flange family asset.
- `20261205162000_replace_reused_timken_tapered_images.sql` replaces one reused third-party image on three SKUs that Timken independently lists in the TS single-row tapered family: 32310, 33208, and 594/592.
- `20261205163000_replace_reused_timken_ts_news_images.sql` replaces one reused Timken news image on two more SKUs independently listed in the TS single-row tapered family: 15101/15243 and 25580/25520.
- `20261205164000_replace_timken_30302_family_image.sql` replaces a third-party image for 30302 after its official Timken page confirmed the TS single-row tapered family and official family asset.
- `20261205165000_replace_timken_ts_family_images_batch.sql` replaces third-party images on five additional SKUs independently listed by Timken in the TS metric single-row family: 31316, 32008X, 32018X, 32924, and 33013.
- `20261205170000_replace_timken_spherical_family_images.sql` records official family-level images for verified EJW33 steel-cage and EMW33 brass-cage spherical roller bearings.
- `20261205171000_add_timken_22206_family_image.sql` records the official Timken 22206EJW33 steel-cage family image.
- `20261205172000_replace_timken_ts_302_series_family_images.sql` replaces third-party images on eleven 302-series SKUs with the official TS family image after Timken product pages confirmed their family classification.
- `20261205173000_add_timken_ts_30219_30238_family_images.sql` records official TS family images for 30219 (official Timken catalog listing) and 30238 (official Timken product page).
- `20261205174000_replace_timken_ts_303_322_323_family_images.sql` replaces third-party images on eight exact SKUs (30303, 30304, 30305, 30306, 30307, 32204, 32205, 32304) after official Timken product pages or the official TS catalog independently confirmed their family classification.
- `20261205175000_replace_timken_ts_313_322_323_family_images.sql` replaces third-party images on seven exact SKUs (31310, 31311, 31312, 32206, 32207, 32208, 32305) after official Timken product pages confirmed their TS single-row tapered family classification.
- The 31310, 31311, 31312, 32206, 32207, 32208, and 32305 product-page evidence was rechecked against Timken's TS Metric family catalog on 2026-12-05.

These migrations do not change prices, stock, fitment, or descriptions. Image changes use exact SKU and previous-image guards.

## Additional verified TS family image batch

- `20261205180000_replace_timken_ts_303_313_322_323_family_images.sql` replaces third-party images on ten exact SKUs (30314, 30316, 30317, 30318, 31313, 32211, 32212, 32213, 32214, and 32309) after official Timken TS Metric product pages or catalog listings confirmed their family classification.
- These ten SKUs use the official TS family representative image and are labeled as family-level illustrations, not exact-SKU photographs.

## Additional verified TS family image batch

- `20261205181000_replace_timken_ts_303_313_family_images.sql` replaces third-party images on seven exact SKUs (30313, 30319, 30320, 30322, 31309, 31317, and 31318) after official Timken TS Metric catalog or product pages confirmed their family classification.
- These seven SKUs use the official TS family representative image and are labeled as family-level illustrations, not exact-SKU photographs.

## Additional TS family image batch (2026-12-05)

- The next five verified SKUs are 32004X, 31320X, 31324X, 31326X, and 31328X. Each official Timken TS Metric product page confirms its single-row tapered roller bearing family.
- All five use the official TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; the image is not an exact-SKU photograph.
- Migration `20261205190000_replace_timken_ts_next_5_family_images.sql` uses exact-SKU, exact-previous-image, and unclassified-provenance guards. It does not alter prices, stock, fitment, dimensions, or descriptions.

## Additional 3200-series TS family image batch (2026-12-05)

- Verified Timken TS Metric references for 32006X, 32007X, 32009X, and 32010X.
- All four use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205191000_replace_timken_ts_3200x_next_4_family_images.sql` uses exact SKU, exact previous-image URL, and unclassified-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.

## Additional 3201-series TS family image batch (2026-12-05)

- Verified Timken TS Metric references for 32011X, 32012X, 32013X, 32014X, and 32015X.
- All five use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205192000_replace_timken_ts_3201x_next_5_family_images.sql` uses exact SKU, exact previous-image URL, and unclassified-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.

## Additional verified spherical EJW33 family image batch (2026-12-05)

- Timken's official product page identifies `22208EJW33` as a spherical roller bearing in the steel-cage family and displays the official `Timken_SRB_Steel-EJW33.jpg` asset.
- Timken's official product page identifies `22211KEJW33` as a spherical roller bearing in the steel-cage family; the official steel-cage catalog lists the part number in the same EJW33 family.
- Both SKUs use the official Timken EJW33 family illustration at `https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg`, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`. It is not an exact-SKU photograph.
- Migration `20261205193000_add_timken_srb_ejw33_family_images.sql` uses exact SKU, exact previous-image URL, and unclassified-provenance guards. It changes no prices, stock, fitment, dimensions, or descriptions.


## Additional 3201-series TS family image batch (2026-12-05)

- Official Timken product pages identify 32016X, 32017X, 32019X, and 32020X as Tapered Roller Bearings - TS (Tapered Single) Metric and display the official TS family asset.
- All four use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205194000_replace_timken_ts_3201x_next_4.sql` uses exact SKU, exact previous-image URL, and unclassified-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 3202-series TS family image batch (2026-12-05)

- Official Timken product pages identify 32021X, 32024X, and 32026X as Tapered Roller Bearings - TS (Tapered Single) Metric and display the official TS family asset.
- All three use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205195000_replace_timken_ts_3202x_family_images.sql` uses exact SKU, exact previous-image URL, and unclassified-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 3221-series TS family image batch (2026-12-05)

- Timken's official TS Metric product page confirms 32215 and 32217; the official TS Metric catalog listing confirms 32216 and 32218.
- All four use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205200000_replace_timken_ts_3221x_family_images.sql` uses exact SKU, exact previous-image URL, and unclassified-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 303-series TS family image batch (2026-12-05)

- Timken's official Metric Tapered Roller Bearing catalog identifies 30324; the official Timken Tapered Roller Bearing catalog identifies 30326. Both are listed as single-row tapered roller bearings.
- Both use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205201000_replace_timken_30324_30326_family_images.sql` uses exact SKU, exact previous-image URL, and unclassified-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 3202-series TS family image batch (2026-12-05)

- Official Timken product pages identify 32028X, 32030X, 32032X, 32034X, and 32036X as Tapered Roller Bearings - TS (Tapered Single) Metric and display the official TS family asset.
- All five use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205202000_replace_timken_ts_3202x_next_5.sql` uses exact SKU, exact previous-image URL, and unclassified-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 322-series TS metric family image batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 32219, 32221, 32224, 32226, and 32228.
- The official TS family illustration is recorded as `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, never as an exact-SKU photograph.
- Migration `20261205203000_replace_timken_3221x_3222x_ts_family_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 3223-series TS metric family image batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 32230, 32232, 32236, and 32238.
- The official TS family illustration is recorded as `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not an exact-SKU photograph.
- Migration `20261205204000_replace_timken_3223x_ts_family_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 3231-series TS metric family image batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 32314, 32315, and 32317.
- The official TS family illustration is recorded as `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not an exact-SKU photograph.
- Migration `20261205205000_replace_timken_3231x_ts_family_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 3301/3311-series TS metric family image batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 33014, 33015, and 33113.
- The official TS family illustration is recorded as `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not an exact-SKU photograph.
- Migration `20261205210000_replace_timken_3301x_33113_ts_family_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 331-series TS metric family image batch (2026-12-05)

- Official Timken TS Metric catalog listing confirms 33109; the individual official Timken product page confirms 33117.
- The official TS family illustration is recorded as `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not an exact-SKU photograph.
- Migration `20261205211000_replace_timken_33109_33117_ts_family_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 330-series TS metric family image batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 33010, 33011, 33012, and 33016 and display the official TS family asset.
- All four use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205212000_replace_timken_ts_33010_33016_family_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 331/332-series TS metric family image batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 33111, 33112, 33116, 33118, 33122, 33205, 33209, 33210, 33211, and 33212 and display the official TS family asset.
- All ten use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205213000_replace_timken_ts_331_332_family_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 332-series TS metric family image batch (2026-12-05)

- Official Timken TS Metric product pages confirm 33216, 33217, and 33220; the official TS Metric catalog listing confirms 33206. The 33206 page also appears in Timken's official cup-series documentation.
- All four use the official Timken TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205214000_replace_timken_ts_33206_33220_family_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional TS Metric catalog-list batch (2026-12-05)

- Timken's official TS Metric catalog listing page 2 explicitly lists 33207 and the combined part number JHM88540 / JHM88513.
- Both use the official TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205215000_replace_timken_ts_catalog_page2_33207_jhm88540.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional TS Metric image batch (2026-12-05)

- Official Timken TS Metric product page confirms 33017.
- Official TS Metric catalog and product records confirm 33213 and 30302; official Timken's combined X33215 / Y33215 page confirms 33215.
- All four use the official TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205220000_replace_timken_ts_33017_33213_33215_30302.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional individually verified TS Metric batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 32222, 32312, 32313, 32316, 32318, 32319, 32320, 33018, 33019, 33020, and 33024.
- All eleven use the official TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205221000_replace_timken_ts_32222_32312_32320_33024.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 323/330/331 TS Metric image batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 32312, 32313, 32316, 32318, 32319, 32320, 33018, 33019, 33020, 33024, 33108, and 33110.
- All twelve use the official Timken TS Metric family assembly illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205221000_replace_timken_ts_323_330_series.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional verified TS Metric batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 32321, 32322, 32326, 32926, 32928, 32930, 32934, 33108, and 33110.
- All nine use the official TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205222000_replace_timken_ts_32321_32326_32934_33110.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 323/329 TS Metric image batch (2026-12-05)

- Official Timken TS Metric product pages individually confirm 32321, 32322, 32326, 32926, 32928, 32930, 32934, 32938, and 32940.
- All nine use the official Timken TS Metric family assembly illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205222000_replace_timken_ts_323_329_series.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional official cylindrical and deep-groove family images (2026-12-05)

- Timken's official NU205ETP page confirms the ETP polymer-cage cylindrical roller family and its official ETP family illustration.
- Timken's official Fafnir pages confirm 209K and 210K as open deep-groove ball bearings and display the official ball-family collage asset.
- The ETP image is restricted to NU205ETP; the deep-groove collage is restricted to 209K and 210K. Both are marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photos.
- Migration `20261205223000_replace_timken_nu205etp_209k_210k_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional imperial and metric TS family batch (2026-12-05)

- Official Timken's TS Imperial product page confirms the combined 15115 / 15245 bearing.
- Official Timken TS Metric pages individually confirm 32038X, 32040X, and 33030.
- All four use the official TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205224000_replace_timken_ts_15115_32038x_32040x_33030.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional TS Metric catalog-list image batch (2026-12-05)

- Timken's official TS Metric catalog listing page 2 confirms 32307; page 18 confirms 32234; the individual Timken product page confirms 33030.
- All three use the official TS Metric family assembly illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205224000_replace_timken_ts_32234_32307_33030.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional 32311 TS engineering-documentation batch (2026-12-05)

- Timken's official TS Engineering PDF, page 11, identifies both 32311 and 32311B in the TS tapered-roller bearing series.
- Both use the official Timken TS family assembly illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205225000_replace_timken_ts_32311_32311b.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional verified UCF/UCP mounted-unit image batch (2026-12-05)

- Official Timken UCF205/UCF207/UCF208 product pages confirm the UCF 200 four-bolt square-flange housing family and display the official `Housed_Unit_U-Series_UCF305.JPG` asset.
- Official Timken UCP205 product page confirms the UCP 200 two-bolt pillow-block family and its official `UCP.jpg` asset.
- The family-specific assets are recorded for TIMKEN-UCF205, TIMKEN-UCF207, TIMKEN-UCF208, and UCP205 as `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`, not exact-SKU photographs.
- Migration `20261205230000_replace_timken_remaining_ucf_ucp_images.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional verified TS Imperial assembly image (2026-12-05)

- Timken's official TS Imperial product page identifies the exact combined bearing number LM11949 / LM11910 and displays the TS single-row tapered assembly image.
- The catalog row TIMKEN-LM11949/LM11910 uses the official TS family illustration marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; this is not an exact-SKU photograph.
- Migration `20261205231000_replace_timken_lm11949_lm11910_image.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional verified 32005X TS family image (2026-12-05)

- Timken's official TS Metric catalog/product record for the 32005X family confirms the single-row tapered roller bearing family and links the official TS assembly image.
- TIMKEN-32005X uses the official TS family representative illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205230000_replace_timken_32005x_ts_family_image.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional individually verified TS Metric batch (2026-12-05)

- Official Timken product records confirm 32022X (single cone X32022X and cup Y32022X), 32220 (X32220/Y32220), 33021 (X33021/Y33021), 33022 (Y33022), and 33115 (X33115/Y33115) as TS Metric single-row tapered roller bearing parts.
- These five catalog rows use the official Timken TS family assembly illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205232000_replace_timken_ts_32022x_32220_33021_33022_33115.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional verified 32205-B TS family image (2026-12-05)

- Timken's official records identify X32205-B as the single cone and Y32205-B as the single cup in the TS tapered roller bearing family.
- TIMKEN-32205B uses the official TS family assembly illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is not an exact-SKU photograph.
- Migration `20261205233000_replace_timken_32205b_family_image.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.


## Additional individually verified Timken tapered-roller catalog batch (2026-12-05)

- Timken's official metric catalog lists 30226, 32206B, and 32324; the official tapered-roller catalog lists 31319, 31322X, and 32309B; the official German metric catalog lists 32310B and the 2025 catalog lists 32312B.
- These eight exact part numbers use the official Timken TS single-row tapered-roller family illustration, marked `MANUFACTURER_OFFICIAL` / `FAMILY_REPRESENTATIVE`; it is a family illustration, not an exact-SKU photograph.
- Migration `20261205234000_replace_timken_ts_30226_31319_31322x_32206b_32309b_32310b_32312b_32324.sql` uses exact SKU, exact previous-image URL, and null-provenance guards. No prices, stock, fitment, dimensions, or descriptions are changed.
