-- Isolated access for the new Contact Class library; no existing product changes.
create table if not exists public.bridge_contact_passes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  check (expires_at > granted_at)
);
alter table public.bridge_contact_passes enable row level security;
revoke all on public.bridge_contact_passes from public, anon, authenticated;
grant select, insert, update on public.bridge_contact_passes to service_role;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bridge-contact-keynotes','bridge-contact-keynotes',false,3000000,array['application/pdf'])
on conflict (id) do nothing;

-- Even if a general-purpose storage policy is introduced, members access this
-- bucket only through the library function. Service role is not subject to RLS.
create policy bridge_contact_no_direct_reads on storage.objects as restrictive
for select to anon, authenticated
using (bucket_id <> 'bridge-contact-keynotes');
create policy bridge_contact_no_direct_writes on storage.objects as restrictive
for all to anon, authenticated
using (bucket_id <> 'bridge-contact-keynotes')
with check (bucket_id <> 'bridge-contact-keynotes');
