-- NEOSTUDIO — storage buckets
-- Run after 0001_init.sql. Safe to re-run.

-- Public bucket: portfolio imagery. Served via public CDN URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio', 'portfolio', true, 10485760,
  array['image/jpeg','image/png','image/webp','image/avif','image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Private bucket: client vault attachments. Signed URLs only, 60s TTL.
insert into storage.buckets (id, name, public, file_size_limit)
values ('client-vault', 'client-vault', false, 26214400)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit;

-- No storage.objects policies are created.
-- The anon and authenticated roles get no access to either bucket.
-- Uploads, downloads and signed URLs all go through the service role in
-- src/lib/server/storage.ts, after an authorisation check.
-- The 'portfolio' bucket is public for READS only (public = true), which is
-- what makes plain <img src> work without a signing round-trip.
