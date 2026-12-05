-- Replace only verified Timken UCF/UCP mounted-unit images with the matching official housing-family asset.
-- UCF = four-bolt square flange; UCP = two-bolt pillow block. Never cross-apply housing types.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Housed_Unit_U-Series_UCF305.JPG',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/en-us/item/u-series---four-bolt-flanged-mounted-bearings--ucf/ucf-four-bolt-flange-units/ucf208',
    image_source_note = 'Official Timken UCF four-bolt square-flange mounted-unit family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-UCF205' and image_url = 'https://www.ekugellager.de/15725419-large_default/ucf205.jpg' and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Housed_Unit_U-Series_UCF305.JPG',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/u-series---four-bolt-flanged-mounted-bearings--ucf/ucf-four-bolt-flange-units/ucf207',
    image_source_note = 'Official Timken UCF four-bolt square-flange mounted-unit family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-UCF207' and image_url = 'https://usimg.bjyyb.net/sites/96500/96699/1761634436841689590042177536.jpg' and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Housed_Unit_U-Series_UCF305.JPG',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/en/item/u-series---four-bolt-flanged-mounted-bearings--ucf/ucf-four-bolt-flange-units/ucf208',
    image_source_note = 'Official Timken UCF four-bolt square-flange mounted-unit family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-UCF208' and image_url = 'https://a.allegroimg.com/original/1183ec/da61a7c8420db4bdf9d7eb8971b3/ZESPOL-LOZYSKOWY-UCF-208-TIMKEN-SAMONASTAWNE-40x130x51-2' and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/UCP.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/en/item/u-series---pillow-block-mounted-bearings--ucp-200-/ucp-pillow-block-units/ucp205',
    image_source_note = 'Official Timken UCP two-bolt pillow-block mounted-unit family image. Representative family image, not an exact-SKU photograph.'
where sku = 'UCP205' and image_url = 'https://www.zoro.com/static/cms/product/full/Bearing%20Distributors%20Inc_INDTIMPBXXXXxxUCPxx2BLTxx515x515xx77916c.jpeg' and image_match_level is null;
