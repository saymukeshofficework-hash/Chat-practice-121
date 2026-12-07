insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('bridge-contact-pages','bridge-contact-pages',false,400000,array['image/webp']) on conflict(id) do nothing;
create policy bridge_contact_pages_service_only on storage.objects as restrictive
for all to anon, authenticated
using (bucket_id <> 'bridge-contact-pages') with check (bucket_id <> 'bridge-contact-pages');
