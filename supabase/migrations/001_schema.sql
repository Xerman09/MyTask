-- ============================================================
-- Dynamic Permissions 2.0 — Step 1: Database & Entities
-- Execute this entire file in the Supabase SQL Editor.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. EXTENSIONS
-- ────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- 2. TABLES
-- ────────────────────────────────────────────────────────────

-- 2a. Users (linked to auth.users)
CREATE TABLE public.users (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL,
  full_name     TEXT,
  avatar_url    TEXT,
  role_id       UUID,                       -- convenience label; NOT used for access control
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  public.users IS 'Application-level user profile. Access is NEVER gated on role_id; use user_permissions instead.';
COMMENT ON COLUMN public.users.role_id IS 'Convenience reference to roles table. Does NOT determine access — user_permissions does.';

-- 2b. Roles
CREATE TABLE public.roles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL UNIQUE,
  description     TEXT,
  hierarchy_level INT NOT NULL DEFAULT 100,  -- lower = more powerful (Admin=1)
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  public.roles IS 'Named role labels with hierarchy level for grant-ceiling comparisons.';
COMMENT ON COLUMN public.roles.hierarchy_level IS 'Lower number = more powerful role. Used to enforce grant ceiling.';

-- Add FK after roles table exists
ALTER TABLE public.users
  ADD CONSTRAINT fk_users_role
  FOREIGN KEY (role_id) REFERENCES public.roles(id) ON DELETE SET NULL;

-- 2c. Permissions (atomic permission definitions)
CREATE TABLE public.permissions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code        TEXT NOT NULL UNIQUE,           -- e.g. 'dashboard:view'
  description TEXT,
  category    TEXT,                            -- grouping label for UI
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  public.permissions IS 'Atomic permission definitions. Each code represents one indivisible access right.';

-- 2d. Role ↔ Permissions (template mapping)
CREATE TABLE public.role_permissions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role_id       UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (role_id, permission_id)
);

COMMENT ON TABLE public.role_permissions IS 'Template: which permissions belong to each role. Used for bulk-assign convenience only.';

-- 2e. User ↔ Permissions (AUTHORITATIVE access table)
CREATE TABLE public.user_permissions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  granted_by    UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, permission_id)
);

COMMENT ON TABLE public.user_permissions IS 'Authoritative access table. Every access check queries this table.';

-- 2f. Audit Logs (append-only)
CREATE TABLE public.audit_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,                  -- e.g. 'permission.granted', 'user.created'
  target_type TEXT,                           -- e.g. 'user', 'role', 'permission'
  target_id   UUID,
  metadata    JSONB DEFAULT '{}'::JSONB,      -- arbitrary context
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.audit_logs IS 'Append-only audit trail. UPDATE and DELETE are blocked by trigger.';

-- ────────────────────────────────────────────────────────────
-- 3. INDEXES
-- ────────────────────────────────────────────────────────────
CREATE INDEX idx_user_permissions_user   ON public.user_permissions(user_id);
CREATE INDEX idx_user_permissions_perm   ON public.user_permissions(permission_id);
CREATE INDEX idx_role_permissions_role   ON public.role_permissions(role_id);
CREATE INDEX idx_audit_logs_actor        ON public.audit_logs(actor_id);
CREATE INDEX idx_audit_logs_created      ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action       ON public.audit_logs(action);
CREATE INDEX idx_users_role              ON public.users(role_id);
CREATE INDEX idx_permissions_code        ON public.permissions(code);
CREATE INDEX idx_permissions_category    ON public.permissions(category);

-- ────────────────────────────────────────────────────────────
-- 4. TRIGGER: Auto-create public.users on auth.users INSERT
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ────────────────────────────────────────────────────────────
-- 5. TRIGGER: Auto-update updated_at on users
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_roles_updated_at
  BEFORE UPDATE ON public.roles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

-- ────────────────────────────────────────────────────────────
-- 6. TRIGGER: Prevent mutation of audit_logs
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.prevent_audit_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs cannot be modified or deleted';
END;
$$;

CREATE TRIGGER guard_audit_logs_update
  BEFORE UPDATE ON public.audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_audit_mutation();

CREATE TRIGGER guard_audit_logs_delete
  BEFORE DELETE ON public.audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_audit_mutation();

-- ────────────────────────────────────────────────────────────
-- 7. ROW-LEVEL SECURITY
-- ────────────────────────────────────────────────────────────

-- Enable RLS on all tables
ALTER TABLE public.users            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs       ENABLE ROW LEVEL SECURITY;

-- Users: authenticated users can read all users, update only themselves
CREATE POLICY "Users are viewable by authenticated users"
  ON public.users FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Roles: readable by all authenticated users
CREATE POLICY "Roles are viewable by authenticated users"
  ON public.roles FOR SELECT
  TO authenticated
  USING (TRUE);

-- Permissions: readable by all authenticated users
CREATE POLICY "Permissions are viewable by authenticated users"
  ON public.permissions FOR SELECT
  TO authenticated
  USING (TRUE);

-- Role-Permissions: readable by all authenticated users
CREATE POLICY "Role permissions are viewable by authenticated users"
  ON public.role_permissions FOR SELECT
  TO authenticated
  USING (TRUE);

-- User-Permissions: users can read their own; managers+ handled via service role or RPC
CREATE POLICY "Users can view own permissions"
  ON public.user_permissions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can view permissions they granted"
  ON public.user_permissions FOR SELECT
  TO authenticated
  USING (granted_by = auth.uid());

-- Audit logs: readable by actors who created them (broader access via RPC in Step 3)
CREATE POLICY "Users can view own audit entries"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (actor_id = auth.uid());

-- INSERT policies for server-side operations (service_role bypasses RLS)
CREATE POLICY "Service role can insert user_permissions"
  ON public.user_permissions FOR INSERT
  TO authenticated
  WITH CHECK (TRUE);

CREATE POLICY "Service role can delete user_permissions"
  ON public.user_permissions FOR DELETE
  TO authenticated
  USING (TRUE);

CREATE POLICY "Service role can insert audit_logs"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (TRUE);

-- ────────────────────────────────────────────────────────────
-- 8. SEED DATA
-- ────────────────────────────────────────────────────────────

-- 8a. Roles
INSERT INTO public.roles (name, description, hierarchy_level) VALUES
  ('Admin',   'Full system access. Can manage all entities and grant any permission.', 1),
  ('Manager', 'Can manage users and reports. Cannot manage roles or permissions.',      2),
  ('Agent',   'Operational user. Can view dashboard, users, and reports.',              3),
  ('Viewer',  'Read-only access to the dashboard.',                                    4);

-- 8b. Permission atoms
INSERT INTO public.permissions (code, description, category) VALUES
  ('dashboard:view',     'View the main dashboard',            'Dashboard'),
  ('users:view',         'View user list',                     'Users'),
  ('users:manage',       'Create, edit, and delete users',     'Users'),
  ('roles:view',         'View roles',                         'Roles'),
  ('roles:manage',       'Create, edit, and delete roles',     'Roles'),
  ('permissions:view',   'View permissions',                   'Permissions'),
  ('permissions:manage', 'Create, edit, and delete permissions','Permissions'),
  ('reports:view',       'View reports',                       'Reports'),
  ('reports:manage',     'Manage reports',                     'Reports'),
  ('audit:view',         'View audit logs',                    'Audit'),
  ('audit:manage',       'Manage audit settings',              'Audit'),
  ('settings:manage',    'Manage system settings',             'Settings');

-- 8c. Role ↔ Permission mappings (template)
-- Admin gets ALL permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.name = 'Admin';

-- Manager gets everything EXCEPT roles:manage, permissions:manage, audit:manage
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.name = 'Manager'
  AND p.code NOT IN ('roles:manage', 'permissions:manage', 'audit:manage');

-- Agent gets dashboard:view, users:view, reports:view
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.name = 'Agent'
  AND p.code IN ('dashboard:view', 'users:view', 'reports:view');

-- Viewer gets dashboard:view only
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.name = 'Viewer'
  AND p.code = 'dashboard:view';

-- ────────────────────────────────────────────────────────────
-- 9. HELPER: RPC to get a user's permission codes
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_user_permissions(target_user_id UUID)
RETURNS TEXT[]
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  perm_codes TEXT[];
BEGIN
  SELECT ARRAY_AGG(p.code)
  INTO perm_codes
  FROM public.user_permissions up
  JOIN public.permissions p ON p.id = up.permission_id
  WHERE up.user_id = target_user_id;

  RETURN COALESCE(perm_codes, ARRAY[]::TEXT[]);
END;
$$;

COMMENT ON FUNCTION public.get_user_permissions IS 'Returns an array of permission codes for a given user. Used by middleware and server actions.';

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_permissions TO authenticated;

-- ────────────────────────────────────────────────────────────
-- DONE ✓
-- ────────────────────────────────────────────────────────────
