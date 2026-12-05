-- Replace a reused Timken news image only on two SKUs independently listed in Timken's TS single-row tapered family.
-- Exact SKU and previous-image guards prevent changes to other tapered-bearing constructions.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-imperi-2',
    image_source_note = 'Official Timken TS single-row tapered roller bearing family illustration. Representative family image, not an exact-SKU photograph.'
where sku in ('TIMKEN-15101/15243','TIMKEN-25580/25520')
  and image_url = 'https://news.timken.com/file.php/202816/TKR12010162+resized.jpg'
  and image_match_level is null;
