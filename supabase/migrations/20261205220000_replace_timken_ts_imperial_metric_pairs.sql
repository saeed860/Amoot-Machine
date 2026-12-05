-- Verified official Timken TS pair pages for five imperial/metric tapered bearing assemblies.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('LM11949/LM11910', 'https://lever-es.com/media/catalog/product/cache/207e23213cf636ccdef205098cf3c8a3/1/1/119-26-50-70-71-1_17.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-imperi-2/lm11949-lm11910'),
    ('TIMKEN-33275/33472', 'https://cdn11.bigcommerce.com/s-03842/products/97731/images/404396/PR51998BI51854_33275_33472_timken_33275_33472_Timken_Taper_Roller_Bearing_2_75x4_7_SZ4__71082.1761352977.250.250.jpg?c=2', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-imperi-2/33275-33472'),
    ('TIMKEN-3780/3720', 'https://rodavictoriausa.com/wp-content/uploads/2020/12/3780-Timken.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-imperi-2/3780-3720'),
    ('TIMKEN-48290/48220', 'https://cdn11.bigcommerce.com/s-03842/products/94906/images/401572/PR49173BI49097_48290_48220_timken_48290_48220_Timken_Taper_Roller_Bearing_5x7_1875_SZ4__49182.1761351203.250.250.jpg?c=2', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-imperi-2/48290-48220'),
    ('TIMKEN-JF4049/JF4010', 'https://bearingscope.com/uploads/catalog-images/58/5872fefd6248bd6b0885c8153a07f0ff2c4a3259c15cd6ff9a07959b59b0df99.webp', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/jf4049-jf4010')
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
