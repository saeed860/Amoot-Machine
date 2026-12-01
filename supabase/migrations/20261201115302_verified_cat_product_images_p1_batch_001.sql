-- Exact official Cat Parts Store image assets verified from each matching SKU page.
-- Only fill missing images; never overwrite existing product imagery.
WITH image_map(part_number_normalized, image_url, source_note) AS (
  VALUES
    ('2360957',
     'https://caterpillar.scene7.com/is/image/Caterpillar/CM20220308-e8f4d-168bc?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960',
     'Official Cat Parts Store page for 236-0957 links this exact injector image.'),
    ('2408297',
     'https://caterpillar.scene7.com/is/image/Caterpillar/CM20230306-8f8a9-6e3e7',
     'Official Cat Parts Store page for 240-8297 links this exact one-section gear fuel pump image.'),
    ('2419059',
     'https://caterpillar.scene7.com/is/image/Caterpillar/C10536002',
     'Official Cat Parts Store page for 241-9059 links this exact variable-geometry turbocharger image.'),
    ('2768307',
     'https://caterpillar.scene7.com/is/image/Caterpillar/C10870072',
     'Official Cat Parts Store page for 276-8307 links this exact fuel injector group image.')
)
UPDATE public.part_catalog AS pc
SET image_url = m.image_url,
    source_name = 'Cat Parts Store (official)',
    source_url = 'https://parts.cat.com/en/catcorp/product/' ||
      substring(m.part_number_normalized from 1 for 3) || '-' ||
      substring(m.part_number_normalized from 4),
    source_note = m.source_note || ' Image presence does not establish machine fitment; verify engine serial number and arrangement.',
    verification_status = 'REFERENCE',
    updated_at = now()
FROM image_map AS m
WHERE pc.part_number_normalized = m.part_number_normalized
  AND (pc.image_url IS NULL OR btrim(pc.image_url) = '');

WITH image_map(part_number_normalized, image_url) AS (
  VALUES
    ('2360957','https://caterpillar.scene7.com/is/image/Caterpillar/CM20220308-e8f4d-168bc?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960'),
    ('2408297','https://caterpillar.scene7.com/is/image/Caterpillar/CM20230306-8f8a9-6e3e7'),
    ('2419059','https://caterpillar.scene7.com/is/image/Caterpillar/C10536002'),
    ('2768307','https://caterpillar.scene7.com/is/image/Caterpillar/C10870072')
)
UPDATE public.products AS p
SET image_url = m.image_url,
    updated_at = now()
FROM image_map AS m
WHERE regexp_replace(upper(p.sku),'[^A-Z0-9]','','g') IN
      (m.part_number_normalized, 'CAT' || m.part_number_normalized)
  AND p.status = 'ACTIVE'
  AND (p.image_url IS NULL OR btrim(p.image_url) = '');
