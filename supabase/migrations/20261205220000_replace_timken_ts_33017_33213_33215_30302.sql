-- Official Timken TS Metric pages/catalog confirm these four tapered roller bearing families.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('TIMKEN-33017', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3152770677.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33017'),
    ('TIMKEN-33213', 'https://cdn11.bigcommerce.com/s-z0obka4iep/products/237780/images/1393853/119-26-50-70-71-1__81738.1715027209.386.513.jpg?c=1', 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric'),
    ('TIMKEN-33215', 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/94583/401249/PR48850BI48776_33215_timken_33215_Timken_Taper_Roller_Bearing_75x130x41mm_SZ4__40513.1761350953.jpg?c=2', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/x33215-y33215'),
    ('30302', 'https://cdn.123bearing.com/photos/30302-TIMKEN/A-3-30302-TIMKEN-EN.webp', 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric')
)
update public.products p
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = t.evidence_url,
    image_source_note = 'تصویر رسمی نمونه خانواده بلبرینگ مخروطی تک‌ردیفه Timken TS Metric؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'
from targets t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL');
