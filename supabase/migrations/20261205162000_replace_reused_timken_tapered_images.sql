-- Replace one reused third-party image only on SKUs independently listed by Timken in its TS single-row tapered family.
-- Exact SKU and previous-image guards prevent changes to unrelated tapered-bearing constructions.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric',
    image_source_note = 'Official Timken TS single-row tapered roller bearing family illustration. Representative family image, not an exact-SKU photograph.'
where sku in ('TIMKEN-32310','TIMKEN-33208','TIMKEN-594/592')
  and image_url = 'https://cdn.e-marat.pl/unsafe/fit-in/center/middle/smart/filters:fill%28white,1%29:format%28webp%29:upscale%28%29:quality%2890%29/media/catalog/product/2/9/292a51fc-b5b1-41fb-bdb2-2146724ac738.jpg'
  and image_match_level is null;
