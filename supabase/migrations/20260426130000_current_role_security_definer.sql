-- current_role() used to be a plain SQL function that SELECTs public.profiles.
-- Policy "profiles_admin_select_all" uses current_role() in its USING clause, so
-- evaluating RLS re-entered current_role() → profiles → RLS → … until
-- "stack depth limit exceeded". SECURITY DEFINER lets this read the row once
-- without re-evaluating RLS (table owner; profiles is not FORCE RLS).
CREATE OR REPLACE FUNCTION public."current_role"()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1;
$function$;

COMMENT ON FUNCTION public."current_role"() IS
  'Returns the signed-in user role; SECURITY DEFINER to avoid RLS recursion with policies that call this function while checking profiles.';
