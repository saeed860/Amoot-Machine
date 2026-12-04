-- Keep the SEO catalog reference query fast and deterministic.
-- This partial index matches the active REFERENCE rows and part_number ordering
-- used by GET /api/seo-catalog.
CREATE INDEX IF NOT EXISTS part_catalog_seo_reference_order_idx
  ON public.part_catalog (part_number)
  WHERE is_active IS TRUE
    AND verification_status = 'REFERENCE';
