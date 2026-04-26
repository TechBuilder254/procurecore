-- Self-service signups (no invite) can be held until an admin approves.
-- registration_approved: false = waiting for org admin (cannot use the app)
-- is_active: false is used for both "pending" and "deactivated"; UI distinguishes via registration_approved
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS registration_approved boolean NOT NULL DEFAULT true;

-- Restrict self-service registration: called when auth.users has user_metadata self_registration = 'true'
CREATE OR REPLACE FUNCTION public.apply_self_service_registration()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  uid uuid := auth.uid();
  meta jsonb;
BEGIN
  IF uid IS NULL THEN
    RETURN;
  END IF;
  SELECT u.raw_user_meta_data INTO meta FROM auth.users u WHERE u.id = uid;
  IF coalesce(meta->>'self_registration', '') = 'true' THEN
    UPDATE public.profiles
    SET
      registration_approved = false,
      is_active = false,
      updated_at = now()
    WHERE id = uid;
  END IF;
END;
$fn$;

REVOKE ALL ON FUNCTION public.apply_self_service_registration() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.apply_self_service_registration() TO authenticated;

COMMENT ON FUNCTION public.apply_self_service_registration() IS
  'Sets new self-service profiles to pending until an admin approves. Idempotent for users who are not self_registration in metadata.';
