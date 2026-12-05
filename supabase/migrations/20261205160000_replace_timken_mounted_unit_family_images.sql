-- Replace third-party generic mounted-unit images only for verified Timken UCP/UCF housing families.
-- UCP is a two-bolt pillow block; UCF is a four-bolt square flange.
-- Exact SKU and previous-image guards prevent cross-family changes.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/UCP.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/u-series---pillow-block-mounted-bearings--ucp-200-/ucp-pillow-block-units/ucp205',
    image_source_note = 'Official Timken UCP 200 two-bolt pillow-block family image. Representative family image, not an exact-SKU photograph.'
where sku in ('TIMKEN-UCP201','TIMKEN-UCP206','TIMKEN-UCP207','TIMKEN-UCP208','TIMKEN-UCP209','TIMKEN-UCP210','TIMKEN-UCP211','TIMKEN-UCP212')
  and image_url = 'https://vpk-podshipnik.com.ua/files/product_i/5/00037615_1.jpg'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Housed_Unit_U-Series_UCF305.JPG',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/u-series---four-bolt-flanged-mounted-bearings--ucf/ucf-four-bolt-flange-units',
    image_source_note = 'Official Timken UCF four-bolt square-flange family image. Representative family image, not an exact-SKU photograph.'
where sku in ('TIMKEN-UCF206','TIMKEN-UCF209','TIMKEN-UCF210','TIMKEN-UCF211','TIMKEN-UCF212')
  and image_url = 'https://media-pim.rubix.com/medias/product_image_2d_for_external_use/35/13/1600001531335/UCFTKR14080084-515Wx515H.jpg?v=250307172026+0100'
  and image_match_level is null;
