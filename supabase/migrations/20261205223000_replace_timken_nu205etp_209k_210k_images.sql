-- Official Timken product pages confirm NU205ETP ETP cylindrical roller and 209K/210K Fafnir deep-groove families.
with targets(sku, previous_image_url, new_image_url, evidence_url, note) as (
  values
    ('NU 205 ETP', 'https://restapi.tinex-bell.si/api/b2c/product/image/1981785',
     'https://cad.timken.com/ImgMedium/timken-ETP-cylindrical-roller-bearing-with-polymer-cage-NU216ETPC3-facing-left.jpg',
     'https://cad.timken.com/item/timken--single-row-cylindrical-roller-bearings/cylindrical-roller-radial-bearings-single-row-is/nu205etp',
     'تصویر رسمی نمونه خانواده رولربرینگ استوانه‌ای Timken ETP با قفسه پلیمری؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'),
    ('TIMKEN-209K-(ISO-6209)', 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/80421/377862/PR42224BI42159_6209_timken_6209_Timken_Deep_Groove_Radial_Ball_Bearings_45x85x19mm_SZ4__74043.1761301062.jpg?c=2',
     'https://cad.timken.com/ImgMedium/ball_collage.jpg',
     'https://cad.timken.com/en/item/deep-groove-ball-bearings/fafnir--deep-groove-ball-bearings--9100k--200k-/209k',
     'تصویر رسمی نمونه خانواده بلبرینگ شیارعمیق Timken Fafnir؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'),
    ('TIMKEN-210K-(ISO-6210)', 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/80411/377856/PR42214BI42149_6210_timken_6210_Timken_Deep_Groove_Radial_Ball_Bearings_50x90x20mm_SZ4__10075.1761301054.jpg?c=2',
     'https://cad.timken.com/ImgMedium/ball_collage.jpg',
     'https://cad.timken.com/en/item/deep-groove-ball-bearings/fafnir--deep-groove-ball-bearings--9100k--200k-/210k',
     'تصویر رسمی نمونه خانواده بلبرینگ شیارعمیق Timken Fafnir؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.')
)
update public.products p
set image_url = t.new_image_url,
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = t.evidence_url,
    image_source_note = t.note
from targets t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL');
