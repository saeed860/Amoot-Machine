-- Use the exact product image linked from the official Cat page for 184-3931.
-- Keep the canonical product and normalized catalog image URLs synchronized.
UPDATE public.products
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/C750983',
    updated_at = now()
WHERE sku = '184-3931'
  AND image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20260903-f79da-a5d0';

UPDATE public.part_catalog
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/C750983',
    updated_at = now()
WHERE part_number = '184-3931'
  AND image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20260903-f79da-a5d0';
