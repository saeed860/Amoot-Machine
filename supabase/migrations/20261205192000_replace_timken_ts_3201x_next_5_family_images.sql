-- Official Timken TS family representative images for five verified 3201-series SKUs.
-- Exact SKU, exact previous image URL and unclassified provenance guards.
-- Image-only updates; no price, stock, fitment, dimensions, or descriptions are modified.

update public.products
set image_url='https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg', image_source_type='MANUFACTURER_OFFICIAL',
    image_match_level='FAMILY_REPRESENTATIVE', image_source_url='https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric?pagenum=6&pagesize=25',
    image_source_note='Official Timken TS Metric catalog/product evidence confirms 32011X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku='TIMKEN-32011X' and image_url='https://images.tcdn.com.br/img/img_prod/469103/rolamento_de_rolos_conicos_32011_x_timken_145703_1_a4c01b9ad9a76e5199e13f2ed1a35b6e.png' and image_match_level is null;

update public.products
set image_url='https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg', image_source_type='MANUFACTURER_OFFICIAL',
    image_match_level='FAMILY_REPRESENTATIVE', image_source_url='https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32012x',
    image_source_note='Official Timken TS Metric catalog/product evidence confirms 32012X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku='TIMKEN-32012X' and image_url='https://d3d71ba2asa5oz.cloudfront.net/40000505/images/32012x_2.jpg' and image_match_level is null;

update public.products
set image_url='https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg', image_source_type='MANUFACTURER_OFFICIAL',
    image_match_level='FAMILY_REPRESENTATIVE', image_source_url='https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32013x',
    image_source_note='Official Timken TS Metric catalog/product evidence confirms 32013X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku='TIMKEN-32013X' and image_url='https://images.tcdn.com.br/img/img_prod/469103/rolamento_de_rolos_conicos_32013_x_timken_56643_1_20191017173758.jpg' and image_match_level is null;

update public.products
set image_url='https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg', image_source_type='MANUFACTURER_OFFICIAL',
    image_match_level='FAMILY_REPRESENTATIVE', image_source_url='https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32014x',
    image_source_note='Official Timken TS Metric catalog/product evidence confirms 32014X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku='TIMKEN-32014X' and image_url='https://www.corporacionrst.com/cdn/shop/products/WhatsAppImage2021-03-30at16.38.50_1.jpg?v=1617144056' and image_match_level is null;

update public.products
set image_url='https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg', image_source_type='MANUFACTURER_OFFICIAL',
    image_match_level='FAMILY_REPRESENTATIVE', image_source_url='https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric/32015x',
    image_source_note='Official Timken TS Metric catalog/product evidence confirms 32015X in the single-row tapered roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku='TIMKEN-32015X' and image_url='https://www.bearings.parts/thumbnail.asp?file=assets/images/image/catalog/Tapered_Roller/32015X/32015X%20Metric%20Tapered%20Roller%20Set%20Timken_S.jpg&maxx=450&maxy=0' and image_match_level is null;
