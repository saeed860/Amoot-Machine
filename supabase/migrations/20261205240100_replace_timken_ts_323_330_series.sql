-- Official Timken TS Metric product pages verify these 323/330/331 series bearings.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('TIMKEN-32312', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3137403627.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32312'),
    ('TIMKEN-32313', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3144414384.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32313'),
    ('TIMKEN-32316', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3152770718.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32316'),
    ('TIMKEN-32318', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_090070fd-df01-47eb-8565-80e9713e562f_1200x1200.jpg?v=1675085790', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32318'),
    ('TIMKEN-32319', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3152770620.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32319'),
    ('TIMKEN-32320', 'https://bearing-king.co.uk/cdn/shop/files/60389xxxl.jpg?v=1715693553', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32320'),
    ('TIMKEN-33018', 'https://bearing-king.co.uk/cdn/shop/files/49569.jpg?v=1715750740&width=1946', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33018'),
    ('TIMKEN-33019', 'https://www.bearingscope.com/uploads/catalog-images/bf/bfbfabb337caa5b32eeeede9d5f94ec80dfdc1c90831b86d11c6b9deba3de8b5.webp', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33019'),
    ('TIMKEN-33020', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3125138492.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33020'),
    ('TIMKEN-33024', 'https://bearing-king.co.uk/cdn/shop/files/60425xxxl.jpg?v=1715750748&width=1946', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33024'),
    ('TIMKEN-33108', 'https://cdn.123bearing.eu/photos/33108-TIMKEN/A-3-33108-TIMKEN-EN.webp', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33108'),
    ('TIMKEN-33110', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_9783d846-ed0e-497a-be4b-100d80ebfc4a_1200x1200.jpg?v=1675085892', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33110')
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
