-- The Scene7 asset previously assigned to 1R-0720 is the exact Cat image for 1R-0719.
-- Remove the cross-mapped image from both public-facing product and normalized catalog rows.
-- Keep 1R-0720 image-free until its own exact Cat product-gallery asset is extracted.
UPDATE public.products
SET image_url = NULL, image_gallery = ARRAY[]::text[], updated_at = now()
WHERE sku = '1R-0720'
  AND image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20180403-40488-25261';

UPDATE public.part_catalog
SET image_url = NULL, updated_at = now()
WHERE part_number = '1R-0720'
  AND image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20180403-40488-25261';
