-- Apply official Timken TS metric family image to individually verified SKUs only.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32028x',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32028X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94682/images/401348/PR48949BI48875_32028x_timken_32028x_Timken_Taper_Roller_Bearing_140x210x45mm_SZ4__99370.1761351035.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32030x',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32030X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94681/images/401347/PR48948BI48874_32030x_timken_32030x_Timken_Taper_Roller_Bearing_150x225x48mm_SZ4__17698.1761351035.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32032x',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32032X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94680/images/401346/PR48947BI48873_32032x_timken_32032x_Timken_Taper_Roller_Bearing_160x240x51mm_SZ4__33698.1761351034.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32034x',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32034X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94679/images/401345/PR48946BI48872_32034x_timken_32034x_Timken_Taper_Roller_Bearing_170x260x57mm_SZ4__56543.1761351033.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32036x',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32036X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94678/images/401344/PR48945BI48871_32036x_timken_32036x_Timken_Taper_Roller_Bearing_180x280x64mm_SZ4__28421.1761351032.250.250.jpg?c=2'
  and image_match_level is null;
