-- Annotate the existing official Timken UCP pillow-block family image.
-- Guarded by the exact existing asset URL; never changes image_url or commercial data.
update public.products
set image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/en/item/u-series---pillow-block-mounted-bearings--ucp-200-/ucp-pillow-block-units/ucp205',
    image_source_note = 'Official Timken UCP 200 pillow-block mounted-bearing family illustration. The official UCP205 product page identifies this asset as Timken-Mounted-Bearing-UCP/UCP.jpg; illustrative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-UCP205'
  and image_url = 'https://cad.timken.com/ImgMedium/UCP.jpg'
  and image_match_level is null;

update public.part_catalog
set image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/en/item/u-series---pillow-block-mounted-bearings--ucp-200-/ucp-pillow-block-units/ucp205',
    image_source_note = 'Official Timken UCP 200 pillow-block mounted-bearing family illustration. The official UCP205 product page identifies this asset as Timken-Mounted-Bearing-UCP/UCP.jpg; illustrative family image, not an exact-SKU photograph.'
where image_url = 'https://cad.timken.com/ImgMedium/UCP.jpg'
  and image_match_level is null;
