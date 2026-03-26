-- ============================================================
-- Dynamic Permissions 2.0 — Step 3: Permission Engine & Grant Ceiling
-- Execute this in the Supabase SQL Editor.
-- ============================================================

-- 1. Function to GRANT a permission with Ceiling Enforcement
CREATE OR REPLACE FUNCTION public.grant_permission_with_ceiling(
  target_user_id UUID,
  permission_code TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER -- Runs with elevated privileges to update tables, but we manually check auth
SET search_path = public
AS $$
DECLARE
  grantor_id UUID := auth.uid();
  perm_id UUID;
  has_perm BOOLEAN;
BEGIN
  -- 1. Ensure grantor is authenticated
  IF grantor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to grant permissions';
  END IF;

  -- 2. Resolve the permission ID from the code
  SELECT id INTO perm_id FROM public.permissions WHERE code = permission_code;
  IF perm_id IS NULL THEN
    RAISE EXCEPTION 'Invalid permission code: %', permission_code;
  END IF;

  -- 3. ENFORCE GRANT CEILING: Does the grantor hold this permission?
  SELECT EXISTS (
    SELECT 1 FROM public.user_permissions
    WHERE user_id = grantor_id AND permission_id = perm_id
  ) INTO has_perm;

  -- Note: We trust the seed data or the first Admin created manually.
  -- If the grantor lacks the permission, they cannot give it.
  IF NOT has_perm THEN
    RAISE EXCEPTION 'Grant Ceiling Violation: You cannot grant percentage "%" because you do not hold it yourself.', permission_code;
  END IF;

  -- 4. Check if target already has it to avoid unique constraint error
  IF EXISTS (
    SELECT 1 FROM public.user_permissions
    WHERE user_id = target_user_id AND permission_id = perm_id
  ) THEN
    RETURN; -- Already has it, nothing to do
  END IF;

  -- 5. Perform the grant
  INSERT INTO public.user_permissions (user_id, permission_id, granted_by)
  VALUES (target_user_id, perm_id, grantor_id);

  -- 6. AUDIT LOG: Record the action
  -- We include the target_user_id and perm_code in metadata
  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    grantor_id,
    'permission.granted',
    'user_permission',
    target_user_id,
    jsonb_build_object(
      'permission_code', permission_code,
      'permission_id', perm_id
    )
  );

END;
$$;

-- 2. Function to REVOKE a permission
CREATE OR REPLACE FUNCTION public.revoke_permission_with_ceiling(
  target_user_id UUID,
  permission_code TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  grantor_id UUID := auth.uid();
  perm_id UUID;
  has_perm BOOLEAN;
BEGIN
  -- 1. Ensure grantor is authenticated
  IF grantor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to revoke permissions';
  END IF;

  -- 2. Resolve the permission ID
  SELECT id INTO perm_id FROM public.permissions WHERE code = permission_code;
  IF perm_id IS NULL THEN
    RAISE EXCEPTION 'Invalid permission code: %', permission_code;
  END IF;

  -- 3. ENFORCE CEILING (Optional but consistent): Can only revoke what you could grant?
  -- Usually, managers should be able to revoke any permission from their subordinates.
  -- But for this strict "Dynamic Permissions 2.0" we'll stick to: you must hold the perm to manage it.
  SELECT EXISTS (
    SELECT 1 FROM public.user_permissions
    WHERE user_id = grantor_id AND permission_id = perm_id
  ) INTO has_perm;

  IF NOT has_perm THEN
    RAISE EXCEPTION 'Grant Ceiling Violation: You cannot revoke permission "%" because you do not hold it yourself.', permission_code;
  END IF;

  -- 4. Perform the revocation
  DELETE FROM public.user_permissions
  WHERE user_id = target_user_id AND permission_id = perm_id;

  -- 5. AUDIT LOG
  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    grantor_id,
    'permission.revoked',
    'user_permission',
    target_user_id,
    jsonb_build_object(
      'permission_code', permission_code,
      'permission_id', perm_id
    )
  );

END;
$$;

-- Grant execution to authenticated users
GRANT EXECUTE ON FUNCTION public.grant_permission_with_ceiling TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_permission_with_ceiling TO authenticated;

COMMENT ON FUNCTION public.grant_permission_with_ceiling IS 'Grants an atomic permission to a user ONLY if the grantor themselves holds that permission.';
COMMENT ON FUNCTION public.revoke_permission_with_ceiling IS 'Revokes an atomic permission from a user ONLY if the grantor themselves holds that permission.';
