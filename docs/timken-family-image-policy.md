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
- `20261205180000_replace_timken_ts_303_313_322_323_family_images.sql` covers 30314, 30316, 30317, 30318, 31313, 32211, 32212, 32213, 32214, and 32309.
- `20261205181000_replace_timken_ts_303_313_family_images.sql` covers 30313, 30319, 30320, 30322, 31309, 31317, and 31318.
- `20261205190000_replace_timken_ts_next_5_family_images.sql` covers 32004X, 31320X, 31324X, 31326X, and 31328X.
- `20261205191000_replace_timken_ts_3200x_next_4_family_images.sql` covers 32006X, 32007X, 32009X, and 32010X.
- `20261205192000_replace_timken_ts_3201x_next_5_family_images.sql` covers 32011X, 32012X, 32013X, 32014X, and 32015X.
- `20261205193000_add_timken_srb_ejw33_family_images.sql` covers 22208EJW33 and 22211KEJW33.
- `20261205194000_replace_timken_ts_3201x_next_4.sql` covers 32016X, 32017X, 32019X, and 32020X.
- `20261205195000_replace_timken_ts_3202x_family_images.sql` covers 32021X, 32024X, and 32026X.
- `20261205200000_replace_timken_ts_3221x_family_images.sql` covers 32215, 32216, 32217, and 32218.
- `20261205201000_replace_timken_30324_30326_family_images.sql` covers 30324 and 30326.
- `20261205202000_replace_timken_ts_3202x_next_5.sql` covers 32028X, 32030X, 32032X, 32034X, and 32036X.
- `20261205203000_replace_timken_3221x_3222x_ts_family_images.sql` covers 32219, 32221, 32224, 32226, and 32228.
- `20261205204000_replace_timken_3223x_ts_family_images.sql` covers 32230, 32232, 32236, and 32238.
- `20261205205000_replace_timken_3231x_ts_family_images.sql` covers 32314, 32315, and 32317.
- `20261205210000_replace_timken_3301x_33113_ts_family_images.sql` covers 33014, 33015, and 33113.
- `20261205211000_replace_timken_33109_33117_ts_family_images.sql` covers 33109 and 33117.
- `20261205212000_replace_timken_ts_33010_33016_family_images.sql` covers 33010, 33011, 33012, and 33016.
- `20261205213000_replace_timken_ts_331_332_family_images.sql` covers 33111, 33112, 33116, 33118, 33122, 33205, 33209, 33210, 33211, and 33212.
- `20261205214000_replace_timken_ts_33206_33220_family_images.sql` covers 33206, 33216, 33217, and 33220.
- `20261205215000_replace_timken_ts_catalog_page2_33207_jhm88540.sql` covers 33207 and JHM88540/JHM88513.
- `20261205220000_replace_timken_ts_33017_33213_33215_30302.sql` covers 33017, 33213, 33215, and 30302.
- `20261205221000_replace_timken_ts_323_330_series.sql` and `20261205222000_replace_timken_ts_323_329_series.sql` record individually verified TS Metric products.
- `20261205223000_replace_timken_nu205etp_209k_210k_images.sql` covers NU205ETP, 209K, and 210K with distinct ETP cylindrical and open deep-groove family images.
- `20261205224000_replace_timken_ts_15115_32038x_32040x_33030.sql` covers 15115/15245, 32038X, 32040X, and 33030.
- `20261205224000_replace_timken_ts_32234_32307_33030.sql` covers 32234, 32307, and 33030.
- `20261205225000_replace_timken_ts_32311_32311b.sql` covers 32311 and 32311B.
- `20261205230000_replace_timken_32005x_ts_family_image.sql` records the official TS family image for 32005X after Timken's official catalog/product page confirms the TS family.

All migrations use exact SKU and exact previous-image URL guards plus null/unclassified provenance guards. They do not change prices, stock, fitment, dimensions, or descriptions.
