-- Cat's official 112-6521 product page returns fallback-image.
-- Remove the current All Parts Machinery photo so it is not presented as an official Cat image.
UPDATE public.part_catalog
SET image_url=NULL,
    source_note='Cat Parts Store exact product page for 112-6521 returns fallback-image; prior All Parts Machinery photo was removed from storefront pending an official Cat product image.',
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(part_number),'[^A-Z0-9]','','g'),'^CAT','')='1126521';

UPDATE public.products
SET image_url=NULL,
    updated_at=now()
WHERE regexp_replace(regexp_replace(upper(sku),'[^A-Z0-9]','','g'),'^CAT','')='1126521'
  AND status='ACTIVE';
