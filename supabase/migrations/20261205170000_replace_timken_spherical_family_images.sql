-- Apply manufacturer-official spherical roller family images only to exact verified Timken SKUs.
-- Steel EJW33 and brass EMW33 remain separate; updates require the exact prior image URL.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22208ejw33',
    image_source_note = 'Official Timken 22208EJW33 product page uses the EJW33 steel-cage spherical roller bearing family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22208EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22208w33.jpg&stockcode=22208W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22207ejw33',
    image_source_note = 'Official Timken 22207EJW33 product page identifies the steel-cage EJW33 family and uses the official EJW33 family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22207EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22207w33.jpg&stockcode=22207W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22210ejw33',
    image_source_note = 'Official Timken 22210EJW33 product page identifies the steel-cage EJW33 family and uses the official EJW33 family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22210EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22210w33.jpg&stockcode=22210W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Brass-EMW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-brass-cage/22210emw33',
    image_source_note = 'Official Timken 22210EMW33 product page uses the EMW33 brass-cage spherical roller bearing family image. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22210EMW33'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/112475/391599/PR44276BI44208_22210emw33_timken_22210EMW33_Timken_Spherical_Roller_Bearing_50x90x_SZ4__22201.1761348925.jpg?c=2'
  and image_match_level is null;

-- Additional EJW33 models verified in Timken's official Steel Cage catalog.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/spherical-roller-bearings/spherical-roller-bearings-steel-cage',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22211EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22211w33.jpg&stockcode=22211W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/spherical-roller-bearings/spherical-roller-bearings-steel-cage',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22212EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22212w33.jpg&stockcode=22212W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/spherical-roller-bearings/spherical-roller-bearings-steel-cage',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22213EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22213w33.jpg&stockcode=22213W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/spherical-roller-bearings/spherical-roller-bearings-steel-cage',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22214EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22214w33.jpg&stockcode=22214W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/spherical-roller-bearings/spherical-roller-bearings-steel-cage',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22215EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22215w33.jpg&stockcode=22215W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22216ejw33',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22216EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22216w33.jpg&stockcode=22216W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22217ejw33',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22217EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22217w33.jpg&stockcode=22217W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22218ejw33',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22218EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22218w33.jpg&stockcode=22218W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22222ejw33',
    image_source_note = 'Official Timken Steel Cage catalog confirms the EJW33 spherical roller bearing family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22222EJW33'
  and image_url = 'https://www.georgelodgedirect.co.uk/image.php?filename=22222w33.jpg&stockcode=22222W33&category=0032000c00010004&width=350&height=350'
  and image_match_level is null;

