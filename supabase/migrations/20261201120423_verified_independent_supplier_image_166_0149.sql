-- Exact part-number photo for 166-0149 from an independent Caterpillar parts supplier.
-- The product photograph includes the 166-0149-labelled carton and the injector assembly.
-- Fill only empty image fields; preserve existing A&S Machinery catalog imagery.
WITH image_map AS (
  SELECT
    'https://www.heavyequipmentcorporation.com/Uploads/pro/Caterpillar-Genuine-166-0149.771.3-1.jpg'::text AS image_url
)
UPDATE public.part_catalog AS pc
SET image_url=m.image_url,
    source_name='Heavy Equipment Corporation (independent supplier)',
    source_url='https://www.heavyequipmentcorporation.com/Caterpillar-Genuine-166-0149-p.html',
    source_note='Supplier product photograph shows an injector assembly with carton labelled 166-0149. Image reference only; verify condition, serial number, and arrangement before supply.',
    verification_status='REFERENCE',
    updated_at=now()
FROM image_map AS m
WHERE regexp_replace(regexp_replace(upper(pc.part_number),'[^A-Z0-9]','','g'),'^CAT','')='1660149'
  AND (pc.image_url IS NULL OR btrim(pc.image_url)='');

UPDATE public.products
SET image_url='https://www.heavyequipmentcorporation.com/Uploads/pro/Caterpillar-Genuine-166-0149.771.3-1.jpg',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1660149'
  AND status='ACTIVE'
  AND (image_url IS NULL OR btrim(image_url)='');
