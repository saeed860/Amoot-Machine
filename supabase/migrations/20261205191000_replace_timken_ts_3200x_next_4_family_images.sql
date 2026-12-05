-- Official Timken TS family representative images for four verified 3200-series SKUs.
-- Guard each update by exact SKU, exact previous image URL, and unclassified provenance.
-- Image-only updates; no price, stock, fitment, dimensions, or descriptions are changed.

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32006x',
    image_source_note = 'Official Timken TS Metric catalog/product evidence confirms 32006X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32006X'
  and image_url = 'https://static.corremol.com.br/public/corremol/imagens/produtos/rolamento-32006-timken-30x55x17-6893612e87e3a.jpg'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32007x',
    image_source_note = 'Official Timken TS Metric catalog/product evidence confirms 32007X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32007X'
  and image_url = 'https://static.corremol.com.br/public/corremol/imagens/produtos/rolamento-32007-x-timken-35x62x18-68935edf24625.jpg'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=3&pagesize=25',
    image_source_note = 'Official Timken TS Metric catalog/product evidence confirms 32009X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32009X'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/products/94690/images/401356/PR48957BI48883_32009x_timken_32009x_Timken_Taper_Roller_Bearing_45x75x20mm_SZ4__16660.1761351042.250.250.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32010x',
    image_source_note = 'Official Timken TS Metric catalog/product evidence confirms 32010X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-32010X'
  and image_url = 'https://www.northwestbearings.co.uk/image/cache/catalog/products/Bearings/Taper-Roller-Bearings/Taper-Roller-Bearing-Timken-1000x1000.jpg'
  and image_match_level is null;
