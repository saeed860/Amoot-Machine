-- Use the exact product-gallery image linked from the official Cat page for 184-3931.
UPDATE public.products
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/C750983',
    image_gallery = ARRAY['https://caterpillar.scene7.com/is/image/Caterpillar/C750983']::text[],
    updated_at = now()
WHERE sku = '184-3931'
  AND image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20260903-f79da-a5d0f';
