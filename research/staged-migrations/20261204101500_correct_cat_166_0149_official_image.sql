-- Replace the non-image HTML response for CAT-166-0149 with the exact
-- image linked by the official Cat Parts Store product page.
-- Staged in Draft PR only; do not apply to production before approval.
BEGIN;

UPDATE public.products
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/C10870071?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960',
    updated_at = now()
WHERE sku = 'CAT-166-0149'
  AND image_url = 'https://www.heavyequipmentcorporation.com/Uploads/pro/Caterpillar-Genuine-166-0149.771.3-1.jpg';

UPDATE public.part_catalog
SET image_url = 'https://caterpillar.scene7.com/is/image/Caterpillar/C10870071?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960',
    updated_at = now()
WHERE part_number IN ('166-0149', 'CAT-166-0149')
  AND image_url = 'https://www.heavyequipmentcorporation.com/Uploads/pro/Caterpillar-Genuine-166-0149.771.3-1.jpg';

COMMIT;
