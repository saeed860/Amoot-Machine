ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS products_featured_active_idx
  ON public.products (updated_at DESC)
  WHERE is_featured IS TRUE AND status = 'ACTIVE';
