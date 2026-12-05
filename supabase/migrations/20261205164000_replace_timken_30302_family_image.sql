-- Replace the third-party image for 30302 only after Timken's official product page confirms TS family membership.
-- Exact SKU and previous-image guards prevent changes to unrelated tapered-bearing constructions.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/30302',
    image_source_note = 'Official Timken 30302 page identifies TS single-row tapered roller bearing family and uses this official TS family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-30302'
  and image_url = 'https://alliedautoonline.com.au/cdn/shop/files/TIMKEN_de6fb25c-709f-474a-915f-c5c23dbe5b92.jpg?v=1752537287&width=1000'
  and image_match_level is null;
