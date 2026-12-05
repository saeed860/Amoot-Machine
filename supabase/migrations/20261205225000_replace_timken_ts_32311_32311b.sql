-- Official Timken TS engineering documentation identifies both 32311 and 32311B in the TS series.
with targets(sku, previous_image_url) as (
  values
    ('TIMKEN-32311', 'https://cdn11.bigcommerce.com/s-03842/products/94642/images/401308/PR48909BI48835_32311_timken_32311_Timken_Taper_Roller_Bearing_55x120x45_5mm_SZ4__39619.1761351002.250.250.jpg?c=2'),
    ('TIMKEN-32311B', 'https://www.simplybearings.ca/cdn/shop/files/trl_751edafb-461a-4167-addf-39ed4f78e4d5.jpg?v=1787316484')
)
update public.products p
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/Asset/Tapered-Single-Roller-Bearings---TS-Engineering.pdf#page=11',
    image_source_note = 'تصویر رسمی نمونه خانواده بلبرینگ مخروطی تک‌ردیفه Timken TS؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'
from targets t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL');
