"use client"

import { useState, useTransition } from "react"
import { grantPermission, revokePermission } from "@/app/actions/permissions"
import { useRouter } from "next/navigation"

interface Permission {
  id: string
  code: string
  description: string
  category: string
}

interface PermissionEditorProps {
  targetUserId: string
  targetUserEmail: string
  allPermissions: Permission[]
  targetUserPermissions: string[]
  grantorPermissions: string[]
}

export default function PermissionEditor({
  targetUserId,
  targetUserEmail,
  allPermissions,
  targetUserPermissions,
  grantorPermissions,
}: PermissionEditorProps) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  
  // Group permissions by category
  const categories = allPermissions.reduce((acc, p) => {
    if (!acc[p.category]) acc[p.category] = []
    acc[p.category].push(p)
    return acc
  }, {} as Record<string, Permission[]>)

  const handleToggle = (code: string, isCurrentlyGranted: boolean) => {
    startTransition(async () => {
      if (isCurrentlyGranted) {
        await revokePermission(targetUserId, code)
      } else {
        await grantPermission(targetUserId, code)
      }
      router.refresh()
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {Object.entries(categories).map(([category, perms]) => (
        <div key={category} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-[#FF6B00]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path d="M12 15v5m-3-2h6M4 11v-1a2 2 0 012-2h12a2 2 0 012 2v1" />
              </svg>
            </div>
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">{category}</h3>
          </div>

          <div className="space-y-4">
            {perms.map((perm) => {
              const isGranted = targetUserPermissions.includes(perm.code)
              const canManage = grantorPermissions.includes(perm.code)
              
              return (
                <div 
                  key={perm.id} 
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    canManage ? 'hover:bg-gray-50 border-gray-50' : 'bg-gray-50/50 border-transparent opacity-60 grayscale'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-900">{perm.code}</span>
                    <span className="text-xs text-gray-400 font-medium">{perm.description}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {!canManage && (
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Locked</span>
                    )}
                    <label className={`relative inline-flex items-center ${canManage ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
                      <input 
                        type="checkbox" 
                        checked={isGranted}
                        disabled={!canManage || isPending}
                        onChange={() => handleToggle(perm.code, isGranted)}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF6B00] peer-disabled:opacity-50"></div>
                    </label>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
