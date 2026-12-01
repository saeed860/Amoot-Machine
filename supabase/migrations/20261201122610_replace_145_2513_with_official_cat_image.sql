-- Replace the third-party 145-2513 photo with the exact Scene7 image linked by Cat's own product page (image link 6).
UPDATE public.part_catalog
SET image_url='https://caterpillar.scene7.com/is/image/Caterpillar/CM20240508-5c37c-3dbc8',
    source_name='Caterpillar Official Parts Store',
    source_url='https://parts.cat.com/en/catcorp/product/145-2513',
    source_note='Exact Cat Parts Store product page for 145-2513 labels this Scene7 asset as the product image. Replaces prior MechSC third-party photo. Image reference only; confirm equipment serial number and arrangement for fitment.',
    verification_status='REFERENCE',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1452513';

UPDATE public.products
SET image_url='https://caterpillar.scene7.com/is/image/Caterpillar/CM20240508-5c37c-3dbc8',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1452513'
  AND status='ACTIVE';
