-- Apply official Timken TS family image to two more 302-series SKUs after official catalog confirmation.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=13',
    image_source_note = 'Official Timken TS metric catalog lists 30219 in the single-row tapered roller family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30219'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/94736/401402/PR49003BI48929_30219_timken_30219_Timken_Taper_Roller_Bearing_95x170x34_5mm_SZ4__27243.1761351080.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/x30238-y30238',
    image_source_note = 'Official Timken 30238 product page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30238'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94725/images/401391/PR48992BI48918_30238_timken_30238_Timken_Taper_Roller_Bearing_190x340x60mm_SZ4__36650.1761351071.250.250.jpg?c=2'
  and image_match_level is null;
