-- Official Timken catalogs/product records independently identify all nine SKUs as single-row metric tapered roller bearings.
-- The official TS assembly asset is a family illustration, not an exact-SKU photograph.
with targets(sku, previous_image_url, source_url) as (
  values
    ('TIMKEN-30226', 'https://www.oliveirarolamentos.com.br/media/catalog/product/cache/1/image/9df78eab33525d08d6e5fb8d27136e95/t/i/timken_3__15.png', 'https://cad.timken.com/item/tapered-roller-bearings---single-cups/tapered-roller-bearings---single-cups---metric/y30226m'),
    ('TIMKEN-31319', 'https://cdn.123bearing.eu/photos/31319-TIMKEN/Y-3-31319-TIMKEN-EN.webp', 'https://www.timken.com/wp-content/uploads/2018/04/Timken-Metric-Tapered-Roller-Bearing-Catalog_10912.pdf#page=12'),
    ('TIMKEN-31322X', 'https://simmering.pl/196074-large_default/31322x-90ka4-tim-110x240x63-tapered-roller-bearing.jpg', 'https://www.timken.com/wp-content/uploads/2019/09/Timken-Tapered-Roller-Bearing-Catalog_10481.pdf#page=422'),
    ('TIMKEN-32205B', 'https://cdn11.bigcommerce.com/s-03842/products/94669/images/401335/PR48936BI48862_32205_b_timken_32205_b_Timken_Taper_Roller_Bearing_25x52x19_25mm_SZ4__78228.1761351025.250.250.jpg?c=2', 'https://www.timken.com/wp-content/uploads/2018/04/Timken-Metric-Tapered-Roller-Bearing-Catalog_10912.pdf#page=4'),
    ('TIMKEN-32206B', 'https://cdn11.bigcommerce.com/s-03842/products/94668/images/401334/PR48935BI48861_32206_b_timken_32206_b_Timken_Taper_Roller_Bearing_30x62x21_25mm_SZ4__89678.1761351024.250.250.jpg?c=2', 'https://www.timken.com/wp-content/uploads/2018/04/Timken-Metric-Tapered-Roller-Bearing-Catalog_10912.pdf#page=4'),
    ('TIMKEN-32309B', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_4d5a590d-4202-4734-9c2f-f22ebfb51793_1200x1200.jpg?v=1675085759', 'https://www.timken.com/wp-content/uploads/2018/04/Timken-Metric-Tapered-Roller-Bearing-Catalog_10912.pdf#page=6'),
    ('TIMKEN-32310B', 'https://www.simplybearings.ca/cdn/shop/files/trl_7b141284-8725-460f-b9cb-8ca13775b794.jpg?v=1787316483', 'https://www.timken.com/wp-content/uploads/2023/07/Metric-Tapered-Roller-Bearings.pdf#page=6'),
    ('TIMKEN-32312B', 'https://bepltd.com/cdn/shop/products/TIMKEN-TRB_8608880d-4ae0-4127-8599-d08ae1373885_1200x1200.jpg?v=1675085771', 'https://www.timken.com/wp-content/uploads/2025/11/Timken-Tapered-Roller-Bearing-Catalog_10481.pdf#page=406'),
    ('TIMKEN-32324', 'https://www.tuli-shop.com/media/catalog/product/3/2/32324_TIMKEN.webp', 'https://www.timken.com/wp-content/uploads/2018/04/Timken-Metric-Tapered-Roller-Bearing-Catalog_10912.pdf#page=14')
)
update public.products p
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = t.source_url,
    image_source_note = 'تصویر رسمی نمونه خانواده بلبرینگ مخروطی تک‌ردیفه متریک Timken؛ تصویر نماینده خانواده است و عکس دقیق این SKU نیست.'
from targets t
where p.sku = t.sku
  and p.image_url = t.previous_image_url
  and p.image_match_level is null
  and (p.image_source_type is null or p.image_source_type <> 'MANUFACTURER_OFFICIAL')
returning p.sku, p.image_source_type, p.image_match_level;