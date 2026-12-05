-- Apply official Timken TS family illustration to individually catalog-verified SKUs only.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://www.timken.com/wp-content/uploads/2016/10/E0400-GB_TimkenMetric-Tapered-Roller-bearings-Catalog-5.pdf',
    image_source_note = 'Official Timken tapered roller bearing catalog identifies this SKU as a single-row tapered roller bearing. Representative TS family illustration, not an exact-SKU photograph.'
where sku = 'TIMKEN-30324'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94707/images/401373/PR48974BI48900_30324_timken_30324_Timken_Taper_Roller_Bearing_120x260x59_5mm_SZ4__84623.1761351056.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://www.timken.com/wp-content/uploads/2025/11/Timken-Tapered-Roller-Bearing-Catalog_10481.pdf',
    image_source_note = 'Official Timken tapered roller bearing catalog identifies this SKU as a single-row tapered roller bearing. Representative TS family illustration, not an exact-SKU photograph.'
where sku = 'TIMKEN-30326'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94706/images/401372/PR48973BI48899_30326_timken_30326_Timken_Taper_Roller_Bearing_130x280x63_75mm_SZ4__39865.1761351055.250.250.jpg?c=2'
  and image_match_level is null;
