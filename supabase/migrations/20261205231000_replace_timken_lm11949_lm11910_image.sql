-- Official Timken TS Imperial page confirms LM11949/LM11910 as one single-row tapered bearing assembly.
update public.products
set image_url = 'https://cad.timken.com/ImgMedium/Timken_TRB_1ROWASSY_TS_32005X-90KA1-A.jpg',
    image_source_type = 'MANUFACTURER_OFFICIAL',
    image_match_level = 'FAMILY_REPRESENTATIVE',
    image_source_url = 'https://cad.timken.com/item/tapered-roller-bearings-ts-tapered-single-/tapered-roller-bearings-ts-tapered-single-imperi-2/lm11949-lm11910',
    image_source_note = 'Official Timken TS Imperial assembly-family illustration for the LM11949/LM11910 cone-and-cup pair. Family representative, not an exact-SKU photograph.'
where sku = 'TIMKEN-LM11949/LM11910'
  and image_url = 'https://cdn11.bigcommerce.com/s-i3oj21z6n2/products/34/images/526/MERBRDZDODJDOUVBQ0ExQTA5RDM6OWMxZDAwN2RjZmVmNjM2YjAzYjExMDRkYmEzNjMzMTg6Ojo6OjA___38473.1511916594.500.750.jpg?c=2'
  and image_match_level is null;
