-- Keep the legacy product alias image aligned with the verified canonical SKU.
-- Conditional update only; preserve any existing non-empty image URL.
-- No price, stock, fitment, or descriptive fields are changed.

BEGIN;

UPDATE public.products
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20210421-8a01a-bd8bf',
    updated_at = now()
WHERE sku = 'CAT-7T-1664'
  AND (image_url IS NULL OR btrim(image_url) = '');

COMMIT;
