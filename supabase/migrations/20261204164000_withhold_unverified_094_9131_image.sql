-- Withhold the generic Timken stock image from three Cat main-bearing-set SKUs.
-- The same generic photo was reused for 094-9131, 094-9132 and 094-9133.
-- Preserve all catalog/product records and all non-image fields.
UPDATE public.products
SET image_url = NULL,
    image_gallery = '{}'::text[],
    updated_at = now()
WHERE sku IN ('CAT-094-9131', 'CAT-094-9132', 'CAT-094-9133')
  AND image_url = 'https://amusindustry.com/wp-content/uploads/2024/01/germany-timken-bearing-500x500.jpg';

UPDATE public.part_catalog
SET image_url = NULL,
    source_note = concat_ws(
      ' | ',
      NULLIF(source_note, ''),
      'Image withheld: prior URL was a generic Timken bearing image; exact-SKU visual match for this 094-913x bearing set was not established. Keep image blank until a verified part-specific image is available.'
    ),
    updated_at = now()
WHERE part_number IN ('CAT-094-9131', 'CAT-094-9132', 'CAT-094-9133')
  AND image_url = 'https://amusindustry.com/wp-content/uploads/2024/01/germany-timken-bearing-500x500.jpg';
