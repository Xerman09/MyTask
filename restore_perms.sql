-- Step 9: Atomic Permission Restoration
INSERT INTO public.permissions (code, description, category)
VALUES 
  ('dashboard:view', 'View the main dashboard', 'Dashboard'),
  ('users:view', 'View user list', 'Users'),
  ('users:manage', 'Create/edit/delete users', 'Users'),
  ('roles:view', 'View roles', 'Users'),
  ('roles:manage', 'Create/edit/delete roles', 'Users'),
  ('permissions:view', 'View permissions', 'System'),
  ('permissions:manage', 'Create/edit/delete permissions', 'System'),
  ('leads:view', 'View leads hub', 'Operations'),
  ('tasks:view', 'View tasks hub', 'Operations'),
  ('reports:view', 'View reports dashboard', 'Analytics'),
  ('audit:view', 'View forensic audit logs', 'System'),
  ('settings:manage', 'Manage system settings', 'System')
ON CONFLICT (code) DO NOTHING;

-- Grant ALL to admin
INSERT INTO public.user_permissions (user_id, permission_id, granted_by)
SELECT u.id, p.id, u.id
FROM public.users u, public.permissions p
WHERE u.email = 'admin@example.com'
ON CONFLICT DO NOTHING;

-- Log the event
INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
SELECT id, 'permission.fix_all_complete', 'user', id, '{"reason": "Comprehensive Step 9 Atomic Restoration"}'
FROM public.users
WHERE email = 'admin@example.com';
