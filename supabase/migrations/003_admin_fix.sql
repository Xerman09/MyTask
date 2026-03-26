-- Ensure admin@example.com has all atomic permissions
INSERT INTO public.user_permissions (user_id, permission_id, granted_by)
SELECT u.id, p.id, u.id
FROM public.users u, public.permissions p
WHERE u.email = 'admin@example.com'
ON CONFLICT DO NOTHING;

-- Verification log
INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
SELECT id, 'permission.fix_all', 'user', id, '{"reason": "Step 9 Administrative Fix"}'
FROM public.users
WHERE email = 'admin@example.com';
