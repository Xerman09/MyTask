import { getUser, getAllPermissions } from "@/app/actions/users"
import { getUserPermissions } from "@/app/actions/permissions"
import { createClient } from "@/utils/supabase/server"
import PermissionEditor from "@/components/PermissionEditor"
import Link from "next/link"

export default async function UserPermissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  // 1. Get Logged-in User (Grantor)
  const { data: { user: grantor } } = await supabase.auth.getUser()
  if (!grantor) return <div>Unauthorized</div>

  // 2. Fetch all necessary data in parallel
  const [
    { user: targetUser },
    { permissions: allPermissions },
    targetUserPermissions,
    grantorPermissions
  ] = await Promise.all([
    getUser(id),
    getAllPermissions(),
    getUserPermissions(id),
    getUserPermissions(grantor.id)
  ])

  if (!targetUser) return <div className="p-8">User not found</div>

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link 
            href={`/dashboard/users/${id}`}
            className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors shadow-sm"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Manage Permissions</h1>
            <p className="text-sm text-gray-500 mt-1">
              Grant or revoke atomic access atoms for <span className="text-[#FF6B00] font-bold">{targetUser.email}</span>.
            </p>
          </div>
        </div>
      </div>

      {/* Permission Editor Component */}
      <PermissionEditor 
        targetUserId={id}
        targetUserEmail={targetUser.email}
        allPermissions={allPermissions || []}
        targetUserPermissions={targetUserPermissions}
        grantorPermissions={grantorPermissions}
      />
    </div>
  )
}
