-- Extend the P1 image pass with two additional exact official Cat assets.
-- Also normalize legacy CAT-prefixed duplicate part_catalog rows without overwriting existing images.
WITH image_map(part_number_normalized, image_url, source_note) AS (
  VALUES
    ('2360957','https://caterpillar.scene7.com/is/image/Caterpillar/CM20220308-e8f4d-168bc?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960','Official Cat Parts Store product image for 236-0957 fuel injector group.'),
    ('2408297','https://caterpillar.scene7.com/is/image/Caterpillar/CM20230306-8f8a9-6e3e7','Official Cat Parts Store product image for 240-8297 one-section gear fuel pump.'),
    ('2419059','https://caterpillar.scene7.com/is/image/Caterpillar/C10536002','Official Cat Parts Store product image for 241-9059 variable-geometry turbocharger.'),
    ('2768307','https://caterpillar.scene7.com/is/image/Caterpillar/C10870072','Official Cat Parts Store product image for 276-8307 fuel injector group.'),
    ('2613450','https://caterpillar.scene7.com/is/image/Caterpillar/CM20151008-50647-25634','Official Cat Parts Store product image for 261-3450 connecting rod bearing.'),
    ('3240532','https://caterpillar.scene7.com/is/image/Caterpillar/CM20151008-52188-18821','Official Cat Parts Store product image for 324-0532 fuel injection pump group.')
)
UPDATE public.part_catalog AS pc
SET image_url = m.image_url,
    source_name = 'Cat Parts Store (official)',
    source_url = 'https://parts.cat.com/en/catcorp/product/' ||
      substring(m.part_number_normalized from 1 for 3) || '-' ||
      substring(m.part_number_normalized from 4),
    source_note = m.source_note || ' Image does not establish stock or machine fitment; confirm serial number and arrangement.',
    verification_status = 'REFERENCE',
    updated_at = now()
FROM image_map AS m
WHERE regexp_replace(regexp_replace(upper(pc.part_number),'[^A-Z0-9]','','g'),'^CAT','') = m.part_number_normalized
  AND (pc.image_url IS NULL OR btrim(pc.image_url) = '');

WITH image_map(part_number_normalized, image_url) AS (
  VALUES
    ('2360957','https://caterpillar.scene7.com/is/image/Caterpillar/CM20220308-e8f4d-168bc?fmt=WebP&hei=960&iccembed=0&layer=COMP&op_sharpen=0&op_usm=1%2C1%2C6%2C0&printres=72&qlt=88%2C1&resmode=sharp2&wid=960'),
    ('2408297','https://caterpillar.scene7.com/is/image/Caterpillar/CM20230306-8f8a9-6e3e7'),
    ('2419059','https://caterpillar.scene7.com/is/image/Caterpillar/C10536002'),
    ('2768307','https://caterpillar.scene7.com/is/image/Caterpillar/C10870072'),
    ('2613450','https://caterpillar.scene7.com/is/image/Caterpillar/CM20151008-50647-25634'),
    ('3240532','https://caterpillar.scene7.com/is/image/Caterpillar/CM20151008-52188-18821')
)
UPDATE public.products AS p
SET image_url = m.image_url,
    updated_at = now()
FROM image_map AS m
WHERE regexp_replace(regexp_replace(upper(p.sku),'[^A-Z0-9]','','g'),'^CAT','') = m.part_number_normalized
  AND p.status = 'ACTIVE'
  AND (p.image_url IS NULL OR btrim(p.image_url) = '');
