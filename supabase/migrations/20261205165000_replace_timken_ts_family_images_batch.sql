-- Replace third-party product images only for SKUs independently listed by Timken in the TS metric single-row tapered family.
-- Each update is guarded by exact SKU and the exact previously stored image URL.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/31316',
    image_source_note = 'Official Timken TS single-row tapered roller bearing family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-31316'
  and image_url = 'https://bearing-king.co.uk/cdn/shop/files/60307xxxl.jpg?v=1715758007&width=1946'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32008x',
    image_source_note = 'Official Timken TS single-row tapered roller bearing family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32008X'
  and image_url = 'https://bearing-king.co.uk/cdn/shop/files/60314xxxl.jpg?v=1715693455'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32018x',
    image_source_note = 'Official Timken TS single-row tapered roller bearing family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32018X'
  and image_url = 'https://bearing-king.co.uk/cdn/shop/files/60325xxxl.jpg?v=1715693469&width=1200'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32924',
    image_source_note = 'Official Timken TS single-row tapered roller bearing family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32924'
  and image_url = 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_408f6be2-7522-451d-9ed3-514575dd67b7_1200x1200.jpg?v=1675085810'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33013',
    image_source_note = 'Official Timken TS single-row tapered roller bearing family illustration. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-33013'
  and image_url = 'https://bearing-king.co.uk/cdn/shop/files/60418xxxl.jpg?v=1715750736&width=1946'
  and image_match_level is null;
