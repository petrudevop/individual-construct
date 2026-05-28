
-- Public buckets serve files via CDN URL without needing a SELECT policy.
-- Removing the broad SELECT policy prevents anonymous LISTing of all files.
DROP POLICY IF EXISTS "site_images_public_read" ON storage.objects;
