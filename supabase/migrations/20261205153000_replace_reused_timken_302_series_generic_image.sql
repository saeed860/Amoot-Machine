-- Replace one reused generic news image with the official Timken TS family illustration.
-- Exact SKU and old-image guards prevent touching other products.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/viewitems/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-metric',
    image_source_note = 'Official Timken TS single-row tapered roller bearing family illustration. The Timken TS metric catalog uses this asset for the TS family; representative image only, not an exact-SKU photograph.'
where sku in ('TIMKEN-30203','TIMKEN-30204','TIMKEN-30205','TIMKEN-30206','TIMKEN-30207','TIMKEN-30208','TIMKEN-30209','TIMKEN-30210','TIMKEN-30211','TIMKEN-30212','TIMKEN-30213','TIMKEN-30214','TIMKEN-30216','TIMKEN-30217','TIMKEN-30218')
  and image_url = 'https://news.timken.com/file.php/202816/TKR12010162+resized.jpg'
  and image_match_level is null;
