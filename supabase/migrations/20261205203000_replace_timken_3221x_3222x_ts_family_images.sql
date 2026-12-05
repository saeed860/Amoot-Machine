-- Replace only reviewed third-party images with the official Timken TS metric family illustration.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32219',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32219'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94665/images/401331/PR48932BI48858_32219_timken_32219_Timken_Taper_Roller_Bearing_95x170x45_5mm_SZ4__93575.1761351022.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32221',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32221'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94663/images/401329/PR48930BI48856_32221_timken_32221_Timken_Taper_Roller_Bearing_105x190x53mm_SZ4__41314.1761351020.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32224',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32224'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94661/images/401327/PR48928BI48854_32224_timken_32224_Timken_Taper_Roller_Bearing_120x215x61_5mm_SZ4__66574.1761351018.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32226',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32226'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94660/images/401326/PR48927BI48853_32226_timken_32226_Timken_Taper_Roller_Bearing_130x230x67_5mm_SZ4__68515.1761351017.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32228',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32228'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94659/images/401325/PR48926BI48852_32228_timken_32228_Timken_Taper_Roller_Bearing_140x250x71_75mm_SZ4__72655.1761351016.250.250.jpg?c=2'
  and image_match_level is null;
