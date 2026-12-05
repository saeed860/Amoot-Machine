-- Replace only reviewed third-party images with the official Timken TS metric family illustration.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=4&pagesize=25',
    image_source_note = 'Official Timken TS Metric catalog page confirms this SKU in the single-row tapered roller bearing family. Representative family illustration, not an exact-SKU photograph.'
where sku = 'TIMKEN-33109'
  and image_url = 'https://www.tuli-shop.com/media/catalog/product/3/3/33109_TIMKEN.webp'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33117',
    image_source_note = 'Official Timken TS Metric catalog page confirms this SKU in the single-row tapered roller bearing family. Representative family illustration, not an exact-SKU photograph.'
where sku = 'TIMKEN-33117'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94590/images/401256/PR48857BI48783_33117_timken_33117_Timken_Taper_Roller_Bearing_85x140x41mm_SZ4__10967.1761350959.250.250.jpg?c=2'
  and image_match_level is null;
