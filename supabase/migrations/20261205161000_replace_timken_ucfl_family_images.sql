-- Replace a reused third-party mounted-unit image only for verified Timken UCFL rows.
-- UCFL is a two-bolt oval flange, distinct from UCF four-bolt square flange and UCP pillow block.
-- Exact SKU and previous-image guards prevent cross-family changes.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Housed_Unit_U-Series_UCFL305.JPG',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/u-series---two-bolt-flanged-mounted-bearings--ucfl/ucfl-two-bolt-flange-units',
    image_source_note = 'Official Timken UCFL 200 two-bolt oval-flange mounted bearing family image. Representative family image, not an exact-SKU photograph.'
where sku in ('TIMKEN-UCFL205','TIMKEN-UCFL206','TIMKEN-UCFL207','TIMKEN-UCFL208','TIMKEN-UCFL209','TIMKEN-UCFL210','TIMKEN-UCFL211','TIMKEN-UCFL212')
  and image_url = 'https://media-pim.rubix.com/medias/product_image_2d_for_external_use/35/13/1600001531335/UCFTKR14080084-515Wx515H.jpg?v=250307172026+0100'
  and image_match_level is null;
