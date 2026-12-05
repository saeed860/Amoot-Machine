-- Official Timken records confirm the X32205-B cone and Y32205-B cup belong to the TS single-row tapered roller bearing family.
-- The shared TS asset is a family illustration, not an exact-SKU photograph.
with target(sku, previous_image_url, source_url) as (
  values (
    'TIMKEN-32205B',
    'https://cdn11.bigcommerce.com/s-03842/products/94669/images/401335/PR48936BI48862_32205_b_timken_32205_b_Timken_Taper_Roller_Bearing_25x52x19_25mm_SZ4__78228.1761351025.250.250.jpg?c=2',
    'https://cad.timken.com/me/item/tapered-roller-bearings---single-cones/tapered-roller-bearings---single-cones---metric/x32205-b-1'
  )
)
update public.products p
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = t.source_url,
    image_source_note = 'تصویر رسمی نمونه خانواده بلبرینگ مخروطی تک‌ردیفه Timken TS؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'
from target t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL')
returning p.sku, p.image_source_type, p.image_match_level, p.image_url;
