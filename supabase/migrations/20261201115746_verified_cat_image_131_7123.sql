-- Exact official Cat Scene7 image linked from the Cat Parts Store page for 131-7123.
-- Fill only empty image fields; preserve the existing third-party image on the legacy CAT-prefixed duplicate.
UPDATE public.part_catalog
SET image_url='https://caterpillar.scene7.com/is/image/Caterpillar/CM20240506-489ac-e80ac',
    source_name='Cat Parts Store (official)',
    source_url='https://parts.cat.com/en/catcorp/product/131-7123',
    source_note='Official Cat Parts Store links this exact 131-7123 sleeve-bearing image. Image does not establish machine fitment; confirm serial number and arrangement.',
    verification_status='REFERENCE',
    updated_at=now()
WHERE part_number_normalized='1317123'
  AND part_number='131-7123'
  AND (image_url IS NULL OR btrim(image_url)='');

UPDATE public.products
SET image_url='https://caterpillar.scene7.com/is/image/Caterpillar/CM20240506-489ac-e80ac',
    updated_at=now()
WHERE sku='131-7123'
  AND status='ACTIVE'
  AND (image_url IS NULL OR btrim(image_url)='');
