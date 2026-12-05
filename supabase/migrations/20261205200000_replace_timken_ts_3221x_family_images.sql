-- Apply official Timken TS metric family image to individually verified SKUs only.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/en/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32215',
    image_source_note = 'Official Timken TS Metric product page or catalog listing confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32215'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/16053/images/399127/PR1291BI1290_32215_timken_32215_Timken_Metric_Taper_Roller_Bearing_75x130x33_25mm_SZ4__39576.1761329326.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=11&pagesize=25',
    image_source_note = 'Official Timken TS Metric product page or catalog listing confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32216'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/16054/images/399128/PR1292BI1291_32216_timken_32216_Timken_Metric_Taper_Roller_Bearing_80x140x35_25mm_SZ4__95672.1761329327.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32217',
    image_source_note = 'Official Timken TS Metric product page or catalog listing confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32217'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/16055/images/399129/PR1293BI1292_32217_timken_32217_Timken_Metric_Taper_Roller_Bearing_85x150x38_50mm_SZ4__08305.1761329328.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=12&pagesize=25',
    image_source_note = 'Official Timken TS Metric product page or catalog listing confirms the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32218'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94666/images/401332/PR48933BI48859_32218_timken_32218_Timken_Taper_Roller_Bearing_90x160x42_5mm_SZ4__33282.1761351022.250.250.jpg?c=2'
  and image_match_level is null;
