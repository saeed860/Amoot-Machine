-- Official Timken TS product pages confirm these four tapered roller bearing assemblies.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('TIMKEN-15115/15245', 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/97977/404642/PR52244BI52095_15115_15245_timken_15115_15245_Timken_Taper_Roller_Bearing_1_1806x2_SZ4__13781.1761353180.jpg?c=2', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-imperi-2/15115-15245'),
    ('TIMKEN-32038X', 'https://www.lenmark.com/cdn/shop/files/759520.jpg?v=1747409206', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32038x'),
    ('TIMKEN-32040X', 'https://store.santent.in/cdn/shop/products/TIMKEN_83271033-6c13-40cc-8133-4b2c7f16927e.png?v=1685343408', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32040x'),
    ('TIMKEN-33030', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3121827504.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33030')
)
update public.products p
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = t.evidence_url,
    image_source_note = 'تصویر رسمی نمونه خانواده بلبرینگ مخروطی تک‌ردیفه Timken TS؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'
from targets t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL');
