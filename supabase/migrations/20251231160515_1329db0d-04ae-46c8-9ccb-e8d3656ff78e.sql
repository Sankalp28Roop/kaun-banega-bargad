-- Make the practice-videos bucket private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'practice-videos';

-- Remove the overly permissive public policy
DROP POLICY IF EXISTS "Anyone can view public videos" ON storage.objects;