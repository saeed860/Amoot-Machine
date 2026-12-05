-- Replace reused non-manufacturer images only on exact Timken TS single-row metric SKUs.
-- Each update requires both the exact SKU and exact previous image URL.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30215',
    image_source_note = 'Official Timken 30215 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30215'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/94739/401405/PR49006BI48932_30215_timken_30215_Timken_Taper_Roller_Bearing_75x130x27_25mm_SZ4__97045.1761351083.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30220',
    image_source_note = 'Official Timken 30220 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30220'
  and image_url = 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_f84aaa1a-e779-441a-b893-95b65ce3678e_1200x1200.jpg?v=1675085479'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30221',
    image_source_note = 'Official Timken 30221 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30221'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94734/images/401400/PR49001BI48927_30221_timken_30221_Timken_Taper_Roller_Bearing_105x190x39mm_SZ4__65970.1761351078.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30222',
    image_source_note = 'Official Timken 30222 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30222'
  and image_url = 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3132152049.jpg'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30224',
    image_source_note = 'Official Timken 30224 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30224'
  and image_url = 'https://i.ebayimg.com/images/g/0RIAAOSwg5tdSUWg/s-l500.jpg'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30228',
    image_source_note = 'Official Timken 30228 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30228'
  and image_url = 'https://i.ebayimg.com/images/g/e~QAAOSwEkJdSm~3/s-l1000.jpg'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30230',
    image_source_note = 'Official Timken 30230 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30230'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94729/images/401395/PR48996BI48922_30230_timken_30230_Timken_Taper_Roller_Bearing_150x270x49mm_SZ4__49746.1761351074.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30232',
    image_source_note = 'Official Timken 30232 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30232'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94728/images/401394/PR48995BI48921_30232_timken_30232_Timken_Taper_Roller_Bearing_160x290x52mm_SZ4__72124.1761351073.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30234',
    image_source_note = 'Official Timken 30234 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30234'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94727/images/401393/PR48994BI48920_30234_timken_30234_Timken_Taper_Roller_Bearing_170x310x57mm_SZ4__41537.1761351072.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30236',
    image_source_note = 'Official Timken 30236 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30236'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94726/images/401392/PR48993BI48919_30236_timken_30236_Timken_Taper_Roller_Bearing_180x320x57mm_SZ4__55101.1761351072.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30240',
    image_source_note = 'Official Timken 30240 page identifies TS single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30240'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94724/images/401390/PR48991BI48917_30240_timken_30240_Timken_Taper_Roller_Bearing_200x360x64mm_SZ4__69901.1761351070.250.250.jpg?c=2'
  and image_match_level is null;

