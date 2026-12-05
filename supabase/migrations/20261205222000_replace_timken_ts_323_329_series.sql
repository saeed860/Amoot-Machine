-- Official Timken TS Metric product pages verify these 323/329-series tapered bearings.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('TIMKEN-32321', 'https://bearing-king.co.uk/cdn/shop/files/60390xxxl.jpg?v=1715693554', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32321'),
    ('TIMKEN-32322', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3125575984.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32322'),
    ('TIMKEN-32326', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_3184b478-4050-4929-803f-eb27bcdcc6ad_1200x1200.jpg?v=1675085802', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32326'),
    ('TIMKEN-32926', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_90d2e6a0-bbe5-40d3-b07a-d8746f8a668c_1200x1200.jpg?v=1675085812', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32926'),
    ('TIMKEN-32928', 'https://cdn11.bigcommerce.com/s-03842/products/94626/images/401292/PR48893BI48819_32928_timken_32928_Timken_Taper_Roller_Bearing_140x190x32mm_SZ4__43995.1761350989.250.250.jpg?c=2', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32928'),
    ('TIMKEN-32930', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_b76b466e-d768-4bd0-b752-1f5247834944_1200x1200.jpg?v=1675085815', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32930'),
    ('TIMKEN-32934', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_b5d910fa-10f5-4881-8545-d006cf9f9adc_1200x1200.jpg?v=1675085826', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32934'),
    ('TIMKEN-32938', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_6d3d255e-f896-4cd8-8de6-6ac373d2c1ec_1200x1200.jpg?v=1675085830', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32938'),
    ('TIMKEN-32940', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3152770255.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32940')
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
