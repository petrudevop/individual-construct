
-- Create a public bucket for site/gallery images
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-images', 'site-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Anyone can read (public bucket)
DROP POLICY IF EXISTS "site_images_public_read" ON storage.objects;
CREATE POLICY "site_images_public_read"
ON storage.objects FOR SELECT
USING (bucket_id = 'site-images');

-- Only admins can upload
DROP POLICY IF EXISTS "site_images_admin_insert" ON storage.objects;
CREATE POLICY "site_images_admin_insert"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::app_role));

-- Only admins can update
DROP POLICY IF EXISTS "site_images_admin_update" ON storage.objects;
CREATE POLICY "site_images_admin_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::app_role));

-- Only admins can delete
DROP POLICY IF EXISTS "site_images_admin_delete" ON storage.objects;
CREATE POLICY "site_images_admin_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::app_role));
