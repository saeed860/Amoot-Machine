-- Official Timken TS Metric catalog listings/pages verify these three exact bearings.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('TIMKEN-32234', 'https://cdn11.bigcommerce.com/s-03842/products/94656/images/401322/PR48923BI48849_32234_timken_32234_Timken_Taper_Roller_Bearing_170x310x91mm_SZ4__16562.1761351014.250.250.jpg?c=2', 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=18&pagesize=25'),
    ('TIMKEN-32307', 'https://cdn11.bigcommerce.com/s-03842/products/94645/images/401311/PR48912BI48838_32307_timken_32307_Timken_Taper_Roller_Bearing_35x80x32_75mm_SZ4__09417.1761351005.250.250.jpg?c=2', 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=2&pagesize=25'),
    ('TIMKEN-33030', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3121827504.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33030')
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
