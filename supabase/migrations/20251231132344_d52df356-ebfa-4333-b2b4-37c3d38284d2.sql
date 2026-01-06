-- Fix function search path for is_jagriti_email
CREATE OR REPLACE FUNCTION public.is_jagriti_email(email TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT email LIKE '%@jagriti.org'
$$;