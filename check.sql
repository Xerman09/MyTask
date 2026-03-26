SELECT u.email, p.code 
FROM "User" u
LEFT JOIN "UserPermission" up ON u.id = up.user_id
LEFT JOIN "Permission" p ON up.permission_id = p.id
WHERE u.email = 'admin@example.com';
