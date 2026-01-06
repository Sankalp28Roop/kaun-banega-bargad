-- Add explicit policy to deny anonymous users from accessing profiles
-- This ensures the anon role cannot read any data from the profiles table
CREATE POLICY "Deny anonymous access to profiles"
ON public.profiles
FOR SELECT
TO anon
USING (false);