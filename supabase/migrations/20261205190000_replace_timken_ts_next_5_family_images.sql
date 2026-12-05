-- Official Timken TS family representative images for five verified metric SKUs.
-- Guard every update by exact SKU, exact previous image URL and unclassified provenance.
-- These are family-level illustrations, not exact-SKU photographs.
-- No pricing, inventory, fitment, specifications, or descriptions are modified.

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32004x',
    image_source_note = 'Official Timken 32004X TS Metric product page confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32004X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/51015/images/400301/PR18217BI18177_32004x_timken_32004X_Timken_Metric_Taper_Roller_Bearing_20x42x15mm_SZ4__37113.1761337255.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/31320x',
    image_source_note = 'Official Timken 31320X TS Metric product page confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-31320X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94694/images/401360/PR48961BI48887_31320x_timken_31320x_Timken_Taper_Roller_Bearing_100x215x56_5mm_SZ4__89768.1761351045.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/31324x',
    image_source_note = 'Official Timken 31324X TS Metric product page confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-31324X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94692/images/401358/PR48959BI48885_31324x_timken_31324x_Timken_Taper_Roller_Bearing_120x260x68mm_SZ4__95784.1761351044.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/31326x',
    image_source_note = 'Official Timken 31326X TS Metric product page confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-31326X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/94691/401357/PR48958BI48884_31326_timken_31326_Timken_Taper_Roller_Bearing_130x280x72mm_SZ4__76887.1761351043.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/31328x',
    image_source_note = 'Official Timken 31328X TS Metric product page confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-31328X'
  and image_url = 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_b320188e-d12b-49a4-9758-6e8dd5e17699_1200x1200.jpg?v=1675085591'
  and image_match_level is null;
