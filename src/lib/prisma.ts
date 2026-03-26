import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"

const prismaClientSingleton = () => {
  const connectionString = process.env.DATABASE_URL
  
  if (!connectionString || connectionString.includes("your-database-url")) {
    console.error("CRITICAL: DATABASE_URL is missing or using placeholder in .env.local")
  }

  const pool = new pg.Pool({ connectionString })
  // @ts-ignore - PrismaPg expects a slightly different Pool type due to versioning differences in @types/pg
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prisma ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma
