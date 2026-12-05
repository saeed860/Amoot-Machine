-- Replace third-party thumbnails only for four Timken TS metric single-row tapered bearings.
-- Official Timken product pages confirm the TS Metric family and display the official TS family asset.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('TIMKEN-33010', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3161685839.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33010'),
    ('TIMKEN-33011', 'https://hctbearings.com/wp-content/uploads/2026/10/timken-33011-30202-main-52e4913605f4.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33011'),
    ('TIMKEN-33012', 'https://cdn.123bearing.eu/photos/33012-TIMKEN/A-3-33012-TIMKEN-EN.webp', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33012'),
    ('TIMKEN-33016', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3152770715.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33016')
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
