-- Apply official Timken TS metric family image to individually verified SKUs only.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32021x',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32021X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94686/images/401352/PR48953BI48879_32021x_timken_32021x_Timken_Taper_Roller_Bearing_105x160x35mm_SZ4__38687.1761351039.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32024x',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32024X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94684/images/401350/PR48951BI48877_32024x_timken_32024x_Timken_Taper_Roller_Bearing_120x180x38mm_SZ4__57099.1761351037.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32026x',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32026X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94683/images/401349/PR48950BI48876_32026x_timken_32026x_Timken_Taper_Roller_Bearing_130x200x45mm_SZ4__28797.1761351036.250.250.jpg?c=2'
  and image_match_level is null;
