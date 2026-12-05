-- Official Timken TS Metric pages/catalog verify these four 332-series single-row tapered bearings.
with targets(sku, previous_image_url, evidence_url) as (
  values
    ('TIMKEN-33206', 'https://www.tuli-shop.com/media/catalog/product/3/3/33206_TIMKEN.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33206'),
    ('TIMKEN-33216', 'https://reliance.ie/product/image/mediumlarge/33216-tim_1.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33216'),
    ('TIMKEN-33217', 'https://ebearing.com.ua/165761-large_default/33217-timken-tapered-roller-bearing.jpg', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33217'),
    ('TIMKEN-33220', 'https://e-marat.pl/_next/image?q=100&url=https%3A%2F%2Fcdn.e-marat.pl%2Funsafe%2Ffit-in%2F550x550%2Fcenter%2Fmiddle%2Fsmart%2Ffilters%3Afill%2528white%2C1%2529%3Aformat%2528webp%2529%3Aupscale%2528%2529%3Aquality%252890%2529%2Fmedia%2Fcatalog%2Fproduct%2F2%2F9%2F292a51fc-b5b1-41fb-bdb2-2146724ac738.jpg&w=1200', 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/33220')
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
