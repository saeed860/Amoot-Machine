-- Correct the CAT 189-0202 image mapping.
-- The previous URL displayed a 7W-2326 oil filter, not the 189-0202 secondary air filter.
-- Use the verified official Cat Parts Store Scene7 image (top-down product view).
UPDATE public.products
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20260505-92b74-13be3?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960',
    image_gallery = ARRAY['https://caterpillar.scene7.com/is/image/Caterpillar/CM20260505-92b74-13be3?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960']::text[],
    updated_at = now()
WHERE sku = 'CAT-189-0202'
  AND image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/CM20260505-f0464-781c7';
