-- Exact Cat Scene7 image link labelled 151-7735 in the official product gallery.
UPDATE public.part_catalog
SET image_url='https://caterpillar.scene7.com/is/image/Caterpillar/CM20230504-edd87-f4c07',
    source_name='Caterpillar Official Parts Store',
    source_url='https://parts.cat.com/en/catcorp/151-7735',
    source_note='Exact Cat Scene7 image link labelled 151-7735 in the official Air Cleaner Element and Cover product gallery. Verify engine serial and arrangement.',
    verification_status='REFERENCE',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1517735';

UPDATE public.products
SET image_url='https://caterpillar.scene7.com/is/image/Caterpillar/CM20230504-edd87-f4c07',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1517735'
  AND status='ACTIVE';
