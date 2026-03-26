"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/utils/supabase/server"
import prisma from "@/lib/prisma"

/**
 * Resolves all permissions for a specific user ID using Prisma.
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
  const permissions = await prisma.userPermission.findMany({
    where: { user_id: userId },
    include: { permission: true },
  })

  return permissions.map((up: any) => up.permission.code)
}

/**
 * Checks if the current authenticated user has a specific permission.
 */
export async function hasPermission(permissionCode: string): Promise<boolean> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  const permissions = await getUserPermissions(user.id)
  return permissions.includes(permissionCode)
}

/**
 * Grants a permission to a target user, enforcing the Grant Ceiling via Prisma.
 */
export async function grantPermission(targetUserId: string, permissionCode: string) {
  const supabase = await createClient()
  const { data: { user: grantor } } = await supabase.auth.getUser()

  if (!grantor) {
    return { success: false, error: "Not authenticated" }
  }

  // 1. Resolve permission ID
  const permission = await prisma.permission.findUnique({
    where: { code: permissionCode },
  })

  if (!permission) {
    return { success: false, error: `Invalid permission code: ${permissionCode}` }
  }

  // 2. ENFORCE GRANT CEILING: Does the grantor hold this permission?
  const grantorPermissions = await getUserPermissions(grantor.id)
  if (!grantorPermissions.includes(permissionCode)) {
    return { 
      success: false, 
      error: `Grant Ceiling Violation: You cannot grant "${permissionCode}" because you do not hold it yourself.` 
    }
  }

  try {
    // 3. Perform grant and audit log in a transaction
    await prisma.$transaction([
      prisma.userPermission.upsert({
        where: {
          user_id_permission_id: {
            user_id: targetUserId,
            permission_id: permission.id,
          },
        },
        update: {}, // Do nothing if already exists
        create: {
          user_id: targetUserId,
          permission_id: permission.id,
          granted_by: grantor.id,
        },
      }),
      prisma.auditLog.create({
        data: {
          actor_id: grantor.id,
          action: "permission.granted",
          target_type: "user_permission",
          target_id: targetUserId,
          metadata: {
            permission_code: permissionCode,
            permission_id: permission.id,
          },
        },
      }),
    ])

    revalidatePath("/dashboard/users")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Revokes a permission from a target user, enforcing the Grant Ceiling.
 */
export async function revokePermission(targetUserId: string, permissionCode: string) {
  const supabase = await createClient()
  const { data: { user: grantor } } = await supabase.auth.getUser()

  if (!grantor) {
    return { success: false, error: "Not authenticated" }
  }

  const permission = await prisma.permission.findUnique({
    where: { code: permissionCode },
  })

  if (!permission) {
    return { success: false, error: `Invalid permission code: ${permissionCode}` }
  }

  // ENFORCE CEILING: You can only revoke what you hold
  const grantorPermissions = await getUserPermissions(grantor.id)
  if (!grantorPermissions.includes(permissionCode)) {
    return { 
      success: false, 
      error: `Grant Ceiling Violation: You cannot revoke "${permissionCode}" because you do not hold it yourself.` 
    }
  }

  try {
    await prisma.$transaction([
      prisma.userPermission.delete({
        where: {
          user_id_permission_id: {
            user_id: targetUserId,
            permission_id: permission.id,
          },
        },
      }),
      prisma.auditLog.create({
        data: {
          actor_id: grantor.id,
          action: "permission.revoked",
          target_type: "user_permission",
          target_id: targetUserId,
          metadata: {
            permission_code: permissionCode,
            permission_id: permission.id,
          },
        },
      }),
    ])

    revalidatePath("/dashboard/users")
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
/**
 * Fetches the most recent audit logs.
 */
export async function getAuditLogs(limit = 50) {
  try {
    const logs = await prisma.auditLog.findMany({
      take: limit,
      orderBy: { created_at: "desc" },
      include: {
        actor: {
          select: { email: true, full_name: true }
        }
      }
    })
    return { logs }
  } catch (error: any) {
    return { error: error.message }
  }
}
