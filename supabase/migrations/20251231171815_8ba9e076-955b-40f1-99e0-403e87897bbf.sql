-- Drop the existing deny policy that uses 'false'
DROP POLICY IF EXISTS "Deny anonymous access to profiles" ON public.profiles;

-- Create a proper policy that checks for authenticated users
-- This policy ensures only authenticated users can access profile data
CREATE POLICY "Require authentication for profiles"
ON public.profiles
FOR SELECT
USING (auth.uid() IS NOT NULL);