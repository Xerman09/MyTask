import { getUsers } from "@/app/actions/users"
import Link from "next/link"

export default async function UsersPage() {
  const { users, error } = await getUsers()

  if (error) {
    return (
      <div className="p-8 bg-red-50 text-red-600 rounded-xl border border-red-100">
        Error loading users: {error}
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage platform access, roles, and account status.</p>
        </div>
        <button className="bg-[#FF6B00] text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-orange-100 hover:scale-[1.02] transition-transform active:scale-[0.98]">
          + Add New User
        </button>
      </div>

      {/* Users Table Card */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">User</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Role</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Joined</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users?.map((user: any) => (
                <tr key={user.id} className="hover:bg-gray-50/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 font-bold overflow-hidden">
                        {user.avatar_url ? (
                          <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          user.email[0].toUpperCase()
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900">{user.full_name || "New User"}</span>
                        <span className="text-xs text-gray-400 font-medium">{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      user.role?.name === 'Admin' ? 'bg-orange-50 text-orange-600' :
                      user.role?.name === 'Manager' ? 'bg-blue-50 text-blue-600' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {user.role?.name || "No Role"}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                       <div className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`}></div>
                       <span className={`text-xs font-bold ${user.is_active ? 'text-green-600' : 'text-red-600'}`}>
                         {user.is_active ? "Active" : "Suspended"}
                       </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-xs text-gray-500 font-medium">
                      {new Date(user.created_at).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link 
                        href={`/dashboard/users/${user.id}/permissions`}
                        className="p-2 rounded-lg bg-gray-50 text-gray-400 hover:text-[#FF6B00] transition-colors"
                        title="Edit Permissions"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                          <path d="M12 15v5m-3-2h6M4 11v-1a2 2 0 012-2h12a2 2 0 012 2v1m-6 4l3 3m0-3l-3 3" />
                        </svg>
                      </Link>
                      <Link 
                        href={`/dashboard/users/${user.id}`}
                        className="p-2 rounded-lg bg-gray-50 text-gray-400 hover:text-gray-900 transition-colors"
                        title="View Profile"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
