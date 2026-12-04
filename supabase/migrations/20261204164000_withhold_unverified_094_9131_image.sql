-- Withhold a generic Timken stock image from Cat part 094-9131.
-- The previous image URL identifies a generic bearing photo, not this exact SKU.
-- Keep the catalog/product rows and all non-image fields unchanged.
UPDATE public.products
SET image_url = NULL,
    image_gallery = '{}'::text[],
    updated_at = now()
WHERE sku = 'CAT-094-9131'
  AND image_url = 'https://amusindustry.com/wp-content/uploads/2024/01/germany-timken-bearing-500x500.jpg';

UPDATE public.part_catalog
SET image_url = NULL,
    source_note = concat_ws(
      ' | ',
      NULLIF(source_note, ''),
      'Image withheld: prior URL was a generic Timken bearing image; exact-SKU visual match for 094-9131 was not established. Keep image blank until a verified part-specific image is available.'
    ),
    updated_at = now()
WHERE part_number = 'CAT-094-9131'
  AND image_url = 'https://amusindustry.com/wp-content/uploads/2024/01/germany-timken-bearing-500x500.jpg';
