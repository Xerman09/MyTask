const { Pool } = require('pg');
const pool = new Pool({
  connectionString: 'postgresql://postgres.oiajqiqhfyqyathlfobz:21UR0280Erman09@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres'
});

async function run() {
  try {
    // 1. Check ALL available permission atoms
    const allPerms = await pool.query('SELECT code FROM public.permissions');
    console.log('--- AVAILABLE PERMS ---');
    console.log(allPerms.rows.map(p => p.code));

    // 2. Check admin user and their perms
    const res = await pool.query(`
      SELECT u.email, p.code 
      FROM public.users u
      LEFT JOIN public.user_permissions up ON u.id = up.user_id
      LEFT JOIN public.permissions p ON up.permission_id = p.id
      WHERE u.email = 'admin@example.com';
    `);
    console.log('--- ADMIN PERMS ---');
    console.log(res.rows.map(r => r.code));

    // 3. Count of users and audit logs for dashboard verification
    const counts = await pool.query(`
      SELECT 
        (SELECT count(*) FROM public.users) as user_count,
        (SELECT count(*) FROM public.audit_logs) as event_count;
    `);
    console.log('--- SYSTEM COUNTS ---');
    console.log(JSON.stringify(counts.rows[0], null, 2));
    
  } catch (err) {
    console.error('SQL Error:', err.message);
  } finally {
    await pool.end();
  }
}
run();
