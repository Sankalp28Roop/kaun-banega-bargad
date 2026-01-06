-- Add policy to deny anonymous access to profiles table
CREATE POLICY "Deny anonymous access to profiles"
ON public.profiles FOR SELECT
TO anon
USING (false);

-- Add policy to deny anonymous access to practice_sessions table  
CREATE POLICY "Deny anonymous access to practice_sessions"
ON public.practice_sessions FOR SELECT
TO anon
USING (false);

-- Add policy to deny anonymous access to user_roles table
CREATE POLICY "Deny anonymous access to user_roles"
ON public.user_roles FOR SELECT
TO anon
USING (false);