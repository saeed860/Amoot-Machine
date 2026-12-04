-- Private storage for customer-supplied machine plates and part photos.
-- Only the store-api Edge Function uses the service role to write/read these objects.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'quote-attachments',
  'quote-attachments',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- No anon/authenticated object policies are created: attachments remain private.
