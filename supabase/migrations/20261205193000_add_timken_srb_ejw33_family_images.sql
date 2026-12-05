-- Apply the official Timken EJW33 steel-cage spherical-roller family illustration
-- only to the two verified SKUs and only if each still has its reviewed prior image.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22208ejw33',
    image_source_note = 'Official Timken product page identifies the EJW33 steel-cage spherical roller family and displays this official family illustration. Representative family image, not an exact-SKU photograph.'
where sku = '22208EJW33'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/images/stencil/500x659/products/112498/391622/PR44299BI44231_22208ejw33_timken_22208EJW33_Timken_Spherical_Roller_Bearing_40x80x_SZ4__53689.1761348945.jpg?c=2'
  and image_match_level is null;

update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_SRB_Steel-EJW33.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/spherical-roller-bearings/spherical-roller-bearings-steel-cage/22211kejw33',
    image_source_note = 'Official Timken product page and steel-cage catalog identify the EJW33 steel-cage spherical roller family. Representative family image, not an exact-SKU photograph.'
where sku = 'TIMKEN-22211KEJW33'
  and image_url = 'https://cdn11.bigcommerce.com/s-03842/images/stencil/1200w/products/112463/391587/PR44264BI44196_22211kejw33_timken_22211KEJW33_Timken_Spherical_Roller_Bearing_55x1_SZ4__64275.1761348915.jpg?compression=lossy'
  and image_match_level is null;
