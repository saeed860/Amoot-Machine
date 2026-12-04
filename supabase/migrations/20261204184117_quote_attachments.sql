-- Private storage for customer-supplied machine plates and part photos.
-- Supabase production has Storage enabled. Local PostgreSQL integration tests may not.
do $$
begin
  if to_regclass('storage.buckets') is not null then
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
  end if;
end
$$;

-- No anon/authenticated object policies are created: attachments remain private.
