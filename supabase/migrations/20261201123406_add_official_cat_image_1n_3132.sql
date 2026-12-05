-- Exact image link labelled 1N-3132 in Cat's 141-1567 included-parts gallery.
UPDATE public.part_catalog
SET image_url='https://caterpillar.scene7.com/is/image/Caterpillar/CM20230308-4b0c3-92c81',
    source_name='Caterpillar Official Parts Store',
    source_url='https://parts.cat.com/en/catcorp/141-1567',
    source_note='Exact Cat Scene7 image link labelled 1N-3132 in the official 141-1567 kit contents list; the standalone Cat page also confirms 1N-3132 is an engine oil filter gasket. Verify equipment configuration.',
    verification_status='REFERENCE',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1N3132';

UPDATE public.products
SET image_url='https://caterpillar.scene7.com/is/image/Caterpillar/CM20230308-4b0c3-92c81',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1N3132'
  AND status='ACTIVE';
