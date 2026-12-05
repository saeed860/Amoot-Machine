-- Replace only reviewed third-party images with the official Timken TS metric family illustration.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32230',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32230'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94658/images/401324/PR48925BI48851_32230_timken_32230_Timken_Taper_Roller_Bearing_150x270x77mm_SZ4__50910.1761351016.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32232',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32232'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94657/images/401323/PR48924BI48850_32232_timken_32232_Timken_Taper_Roller_Bearing_160x290x84mm_SZ4__34922.1761351015.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32236',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32236'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94655/images/401321/PR48922BI48848_32236_timken_32236_Timken_Taper_Roller_Bearing_180x320x91mm_SZ4__47122.1761351013.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32238',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32238'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94654/images/401320/PR48921BI48847_32238_timken_32238_Timken_Taper_Roller_Bearing_190x340x97mm_SZ4__19550.1761351012.250.250.jpg?c=2'
  and image_match_level is null;
