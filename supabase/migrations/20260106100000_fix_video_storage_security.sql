-- Fix video storage security by making bucket private and updating policies
-- Remove the overly permissive policy that allows anyone to view videos
DROP POLICY IF EXISTS "Anyone can view public videos" ON storage.objects;

-- Update the bucket to be private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'practice-videos';

-- Ensure user-specific policies are in place for video access
CREATE POLICY "Users can upload their own videos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'practice-videos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can view their own videos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'practice-videos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Admins can view all videos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'practice-videos' 
  AND public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Users can delete their own videos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'practice-videos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Admins can delete any videos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'practice-videos' 
  AND public.has_role(auth.uid(), 'admin')
);