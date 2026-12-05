-- Replace third-party images only for Timken TS Metric single-row tapered bearings verified on official product pages.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('TIMKEN-33111', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3161685830.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33111'),
    ('TIMKEN-33112', 'https://content.abf.store/productmedia-abf/small_95d93df0a0c2268e613750c94341f517b2cd0ac2_407093_0001.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33112'),
    ('TIMKEN-33116', 'https://www.tuli-shop.com/media/catalog/product/3/3/33116_TIMKEN.webp', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33116'),
    ('TIMKEN-33118', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3125138498.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33118'),
    ('TIMKEN-33122', 'https://cdn.123bearing.eu/photos/33122-TIMKEN/Y-3-33122-TIMKEN-EN.webp', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33122'),
    ('TIMKEN-33205', 'https://www.autopartsandstuff.com/cdn/shop/files/33205_d9f62f1e-5e99-4925-8d6c-e841a7ee2a1d.jpg?v=1792229274', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33205'),
    ('TIMKEN-33209', 'https://reliance.ie/product/image/mediumlarge/33209-tim_1.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33209'),
    ('TIMKEN-33210', 'https://d2j6dbq0eux0bg.cloudfront.net/images/60703282/3125138463.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33210'),
    ('TIMKEN-33211', 'https://reliance.ie/product/image/mediumlarge/33211-tim_1.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33211'),
    ('TIMKEN-33212', 'https://reliance.ie/product/image/mediumlarge/33212-tim_1.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33212')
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
