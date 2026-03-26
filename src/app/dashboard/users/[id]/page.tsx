import { getUser, getRoles, updateUser } from "@/app/actions/users"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function UserEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { user, error: userError } = await getUser(id)
  const { roles, error: rolesError } = await getRoles()

  if (userError || rolesError || !user) {
    return (
      <div className="p-8 bg-red-50 text-red-600 rounded-xl border border-red-100">
        Error loading user data: {userError || rolesError || "User not found"}
      </div>
    )
  }

  async function handleUpdate(formData: FormData) {
    "use server"
    const userId = id
    const full_name = formData.get("full_name") as string
    const role_id = formData.get("role_id") as string
    const is_active = formData.get("is_active") === "on"

    await updateUser(userId, { full_name, role_id, is_active })
    redirect("/dashboard/users")
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link 
            href="/dashboard/users"
            className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors shadow-sm"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Edit Profile</h1>
            <p className="text-sm text-gray-500 mt-1">Configure user details and system access levels.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="col-span-1 bg-white rounded-3xl border border-gray-100 shadow-sm p-8 flex flex-col items-center text-center space-y-4">
          <div className="w-24 h-24 rounded-3xl bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-300 relative group overflow-hidden">
             {user.avatar_url ? (
               <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
             ) : (
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10">
                 <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
               </svg>
             )}
             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold uppercase cursor-pointer">
               Change
             </div>
          </div>
          <div>
            <h3 className="font-bold text-gray-900">{user.full_name || "New User"}</h3>
            <p className="text-sm text-gray-400 font-medium">{user.email}</p>
          </div>
          <div className="pt-4 w-full space-y-2">
            <Link 
              href={`/dashboard/users/${user.id}/permissions`}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-orange-50 text-[#FF6B00] text-sm font-bold border border-orange-100/50 hover:bg-orange-100 transition-colors"
            >
              Manage Permissions
            </Link>
          </div>
        </div>

        {/* Edit Form */}
        <div className="col-span-1 md:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
          <form action={handleUpdate} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">Full Name</label>
              <input 
                name="full_name"
                defaultValue={user.full_name || ""}
                placeholder="e.g. John Doe"
                className="w-full px-5 py-4 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-[#FF6B00] outline-none transition-all font-medium"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1">System Role</label>
              <select 
                name="role_id"
                defaultValue={user.role_id || ""}
                className="w-full px-5 py-4 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-[#FF6B00] outline-none transition-all font-medium appearance-none"
              >
                <option value="">Select a role</option>
                {roles?.map((role: any) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between p-5 rounded-2xl bg-gray-50 border border-gray-100">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-gray-900">Account Access</span>
                <span className="text-xs text-gray-400">Suspend or activate this user's ability to login.</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  name="is_active" 
                  defaultChecked={user.is_active} 
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF6B00]"></div>
              </label>
            </div>

            <div className="pt-4 flex gap-4">
              <button 
                type="submit"
                className="flex-1 bg-[#FF6B00] text-white py-4 rounded-xl font-bold shadow-lg shadow-orange-100 hover:scale-[1.02] transition-transform active:scale-[0.98]"
              >
                Save Changes
              </button>
              <Link 
                href="/dashboard/users"
                className="flex-1 bg-gray-50 text-gray-500 py-4 rounded-xl font-bold text-center hover:bg-gray-100 transition-colors"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
