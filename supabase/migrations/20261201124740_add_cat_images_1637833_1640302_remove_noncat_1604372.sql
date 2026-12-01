-- Add exact Cat gallery images for 163-7833 and 164-0302.
UPDATE public.part_catalog
SET image_url=CASE
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1637833'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20201218-4f724-8d8a7'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1640302'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20251118-b6972-c3c94'
    END,
    source_name='Caterpillar Official Parts Store',
    source_url=CASE
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1637833'
        THEN 'https://parts.cat.com/en/catcorp/163-7833'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1640302'
        THEN 'https://parts.cat.com/en/catcorp/product/164-0302'
    END,
    source_note=CASE
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1637833'
        THEN 'Exact Scene7 image link labelled 163-7833 in Cat Parts Store product gallery. Verify equipment configuration.'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1640302'
        THEN 'Exact Scene7 image link labelled 164-0302 in Cat Parts Store product gallery. Verify engine serial and arrangement.'
    END,
    verification_status='REFERENCE',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','') IN ('1637833','1640302');

UPDATE public.products
SET image_url=CASE
      WHEN regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1637833'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20201218-4f724-8d8a7'
      WHEN regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1640302'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20251118-b6972-c3c94'
    END,
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','') IN ('1637833','1640302')
  AND status='ACTIVE';

-- Cat's exact 160-4372 product page exposes no product gallery image.
-- Remove the third-party A&S Machinery photo instead of labelling it as Cat.
UPDATE public.part_catalog
SET image_url=NULL,
    source_note='Cat Parts Store exact product page for 160-4372 exposes no product gallery photo; prior A&S Machinery image removed from storefront pending an official Cat asset.',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1604372';

UPDATE public.products
SET image_url=NULL,
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1604372'
  AND status='ACTIVE';
