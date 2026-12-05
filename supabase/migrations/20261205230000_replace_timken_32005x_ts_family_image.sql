-- Timken's official TS Metric catalog/product records identify 32005X as a single-row tapered roller bearing family.
with targets(sku, previous_image_url) as (
  values
    ('TIMKEN-32005X', 'https://a.allegroimg.com/original/113c41/d73c41/d73d40704714b1a451490bd83647/Lozysko-stozkowe-TIMKEN-32005X-zwrotnicy-osi-do-CASE-DEUTZ-FENDT-JOHN-DEERE-Numer-katalogowy-czesci-TIMKEN-32005X')
)
update public.products p
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings---single-cups/tapered-roller-bearings---single-cups---metric/y32005x',
    image_source_note = 'تصویر رسمی نمونه خانواده بلبرینگ مخروطی تک‌ردیفه Timken TS؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'
from targets t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL');
