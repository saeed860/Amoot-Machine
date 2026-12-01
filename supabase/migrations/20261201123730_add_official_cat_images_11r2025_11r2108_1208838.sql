-- Exact official Cat Scene7 product-gallery images extracted from Cat Parts Store pages.
UPDATE public.part_catalog
SET image_url=CASE
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='11R2025'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20170508-76204-57647?fmt=webp&hei=384&wid=384'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='11R2108'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20190701-01910-5f23a'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1208838'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20251118-d4c9e-9d581'
    END,
    source_name='Caterpillar Official Parts Store',
    source_url=CASE
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='11R2025'
        THEN 'https://parts.cat.com/en/catcorp/product/11R-2025'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='11R2108'
        THEN 'https://parts.cat.com/en/catcorp/product/11R-2108'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1208838'
        THEN 'https://parts.cat.com/en/catcorp/120-8838'
    END,
    source_note=CASE
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='11R2025'
        THEN 'Exact image link labelled 11R-2025 in Cat Parts Store product comparison gallery; official 11R-2025 product page also lists Product Images. Verify serial and kit/core configuration.'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='11R2108'
        THEN 'Exact Scene7 image link from Cat Parts Store 11R-2108 product gallery. Verify serial and kit/core configuration.'
      WHEN regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1208838'
        THEN 'Exact Scene7 image link from Cat Parts Store 120-8838 product gallery. Verify machine serial and arrangement.'
    END,
    verification_status='REFERENCE',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','') IN ('11R2025','11R2108','1208838');

UPDATE public.products
SET image_url=CASE
      WHEN regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='11R2025'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20170508-76204-57647?fmt=webp&hei=384&wid=384'
      WHEN regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='11R2108'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20190701-01910-5f23a'
      WHEN regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1208838'
        THEN 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20251118-d4c9e-9d581'
    END,
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','') IN ('11R2025','11R2108','1208838')
  AND status='ACTIVE';
