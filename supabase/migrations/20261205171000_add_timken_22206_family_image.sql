-- Apply official Timken EJW33 family image to 22206EJW33 only when the prior image matches exactly.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22206ejw33',
    image_source_note = 'Official Timken 22206EJW33 product page identifies the steel-cage EJW33 family and uses the official EJW33 family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22206EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22206w33.jpg&stockcode=22206W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;
