-- Replace only reviewed third-party images with the official Timken TS metric family illustration.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32314',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32314'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/94639/401305/PR48906BI48832_32314_timken_32314_Timken_Taper_Roller_Bearing_70x150x54mm_SZ4__09726.1761350999.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32315',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32315'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/94638/401304/PR48905BI48831_32315_timken_32315_Timken_Taper_Roller_Bearing_75x160x58mm_SZ4__17605.1761350999.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32317',
    image_source_note = 'Official Timken product page identifies this SKU as a TS metric single-row tapered roller bearing and displays the official TS family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32317'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94636/images/401302/PR48903BI48829_32317_timken_32317_Timken_Taper_Roller_Bearing_85x180x63_5mm_SZ4__11534.1761350997.250.250.jpg?c=2'
  and image_match_level is null;
