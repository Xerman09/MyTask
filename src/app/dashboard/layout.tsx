import { redirect } from "next/navigation"
import { createClient } from "@/utils/supabase/server"
import { getUserPermissions } from "@/app/actions/permissions"
import Sidebar from "@/components/Sidebar"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  // 1. Get current user
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/login")
  }

  // 2. Fetch permission atoms for the dynamic sidebar
  const permissions = await getUserPermissions(user.id)

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Dynamic Sidebar */}
      <Sidebar permissions={permissions} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Placeholder */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0">
          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Overview</h2>
            <p className="text-xs text-gray-500 font-medium font-inter">Welcome back, {user.email?.split("@")[0]}</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400">
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                 <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
               </svg>
             </div>
             <div className="w-10 h-10 rounded-xl bg-[#FF6B00] shadow-lg shadow-orange-100"></div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-gray-200">
          {children}
        </div>
      </main>
    </div>
  )
}
