-- Official Timken TS Metric records independently confirm these five SKUs as single-row tapered roller bearings.
-- The asset is a family illustration, not an exact-SKU photograph.
with targets(sku, previous_image_url, source_url) as (
  values
    ('TIMKEN-32022X', 'https://cdn11.bigcommerce.com/s-03842/products/94685/images/401351/PR48952BI48878_32022x_timken_32022x_Timken_Taper_Roller_Bearing_110x170x38mm_SZ4__89392.1761351038.250.250.jpg?c=2', 'https://cad.timken.com/item/tapered-roller-bearings---single-cones/tapered-roller-bearings---single-cones---metric/x32022x'),
    ('TIMKEN-32220', 'https://cdn11.bigcommerce.com/s-03842/products/94664/images/401330/PR48931BI48857_32220_timken_32220_Timken_Taper_Roller_Bearing_100x180x49mm_SZ4__41334.1761351020.250.250.jpg?c=2', 'https://cad.timken.com/item/tapered-roller-bearings---single-cones/tapered-roller-bearings---single-cones---metric/x32220'),
    ('TIMKEN-33021', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_70335e2d-39a9-44d3-8576-4c30ca8cb432_1200x1200.jpg?v=1675085881', 'https://cad.timken.com/item/tapered-roller-bearings---single-cones/tapered-roller-bearings---single-cones---metric/x33021'),
    ('TIMKEN-33022', 'https://www.tuli-shop.com/media/catalog/product/3/3/33022_TIMKEN_1.webp', 'https://cad.timken.com/item/tapered-roller-bearings---single-cups/tapered-roller-bearings---single-cups---metric/y33022'),
    ('TIMKEN-33115', 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/94592/401258/PR48859BI48785_33115_timken_33115_Timken_Taper_Roller_Bearing_75x125x37mm_SZ4__20729.1761350961.jpg?c=2', 'https://cad.timken.com/item/tapered-roller-bearings---single-cones/tapered-roller-bearings---single-cones---metric/x33115')
)
update public.products p
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = t.source_url,
    image_source_note = 'تصویر رسمی نمونه خانواده بلبرینگ مخروطی تک‌ردیفه Timken TS؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'
from targets t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL')
returning p.sku, p.image_source_type, p.image_match_level, p.image_url;
