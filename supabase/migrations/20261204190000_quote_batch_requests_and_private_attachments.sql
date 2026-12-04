-- Additive-only support for multi-part quote requests and private machine-plate photos.
ALTER TABLE public.quotes
  ADD COLUMN IF NOT EXISTS part_numbers jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS serial_number text,
  ADD COLUMN IF NOT EXISTS arrangement_number text,
  ADD COLUMN IF NOT EXISTS attachment_path text,
  ADD COLUMN IF NOT EXISTS attachment_mime_type text,
  ADD COLUMN IF NOT EXISTS attachment_size_bytes bigint;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'quotes_part_numbers_array_check'
      AND conrelid = 'public.quotes'::regclass
  ) THEN
    ALTER TABLE public.quotes
      ADD CONSTRAINT quotes_part_numbers_array_check
      CHECK (jsonb_typeof(part_numbers) = 'array') NOT VALID;
    ALTER TABLE public.quotes VALIDATE CONSTRAINT quotes_part_numbers_array_check;
  END IF;
END $$;

-- Supabase Storage is available in hosted projects; local Postgres CI may not install
-- the storage schema. Keep the migration portable while provisioning the private bucket
-- whenever the Storage schema exists.
DO $bucket$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('quote-attachments', 'quote-attachments', false, 8388608, ARRAY['image/jpeg','image/png','image/webp'])
    ON CONFLICT (id) DO UPDATE SET
      public = false,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;
  END IF;
END $bucket$;
