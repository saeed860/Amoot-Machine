-- Add only exact-SKU official Caterpillar images verified on 2026-12-05.
-- Source evidence: research/image-audit/cat-bearing-image-verified-2026-12-05.json
-- Conditional updates: do not overwrite any existing image URL.
-- No price, stock, fitment, or descriptive fields are changed.

BEGIN;

UPDATE public.products
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20200812-1ec9f-efa18',
    updated_at = now()
WHERE sku = '8G-4189'
  AND (image_url IS NULL OR btrim(image_url) = '');

UPDATE public.part_catalog
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20200812-1ec9f-efa18',
    updated_at = now()
WHERE part_number IN ('8G-4189', 'CAT-8G-4189')
  AND (image_url IS NULL OR btrim(image_url) = '');

UPDATE public.products
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20210421-8a01a-bd8bf',
    updated_at = now()
WHERE sku = '7T-1664'
  AND (image_url IS NULL OR btrim(image_url) = '');

UPDATE public.part_catalog
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20210421-8a01a-bd8bf',
    updated_at = now()
WHERE part_number IN ('7T-1664', 'CAT-7T-1664')
  AND (image_url IS NULL OR btrim(image_url) = '');

COMMIT;
