-- Official Timken TS Metric catalog page 2 lists both the 33207 bearing and JHM88540 / JHM88513.
with targets(sku, previous_image_url) as (
  values
    ('TIMKEN-33207', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3323970974.jpg'),
    ('TIMKEN-JHM88540/JHM88513', 'https://www.bearingscope.com/uploads/catalog-images/58/5872fefd6248bd6b0885c8153a07f0ff2c4a3259c15cd6ff9a07959b59b0df99.webp')
)
update public.products p
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=2',
    image_source_note = 'تصویر رسمی نمونه خانواده بلبرینگ مخروطی تک‌ردیفه Timken TS Metric؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'
from targets t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL');
