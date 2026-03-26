SELECT u.email, p.code 
FROM "User" u
JOIN "UserPermission" up ON u.id = up.user_id
JOIN "Permission" p ON up.permission_id = p.id
WHERE u.email = 'admin@example.com';
