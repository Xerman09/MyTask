import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const connectionString = process.env.DATABASE_URL
const pool = new pg.Pool({ connectionString })
// @ts-ignore
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const users = await prisma.user.findMany({
    include: { role: true }
  })
  console.log('--- USERS ---')
  console.log(JSON.stringify(users.map(u => ({ email: u.email, role: u.role?.name })), null, 2))

  const admin = users.find(u => u.email === 'admin@example.com')
  if (admin) {
    const perms = await prisma.userPermission.findMany({
      where: { user_id: admin.id },
      include: { permission: true }
    })
    console.log('--- ADMIN PERMS ---')
    console.log(perms.map(p => p.permission.code))
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())
