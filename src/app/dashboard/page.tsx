import { getUserPermissions } from "@/app/actions/permissions"
import { createClient } from "@/utils/supabase/server"
import { ShieldCheck, Users, Activity, Lock } from "lucide-react"
import prisma from "@/lib/prisma"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null
  
  const permissions = await getUserPermissions(user.id)

  // 3. Fetch real-time metrics
  const [userCount, eventCount] = await Promise.all([
    prisma.user.count(),
    prisma.auditLog.count()
  ])

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          label="Active Users" 
          value={userCount.toLocaleString()} 
          icon={Users} 
          color="bg-blue-50 text-blue-600" 
          trend="+0% from last month"
        />
        <StatsCard 
          label="Permissions Set" 
          value={permissions.length.toString()} 
          icon={ShieldCheck} 
          color="bg-orange-50 text-[#FF6B00]" 
          trend="Atomic atoms active"
        />
        <StatsCard 
          label="System Events" 
          value={eventCount >= 1000 ? `${(eventCount / 1000).toFixed(1)}k` : eventCount.toString()} 
          icon={Activity} 
          color="bg-green-50 text-green-600" 
          trend="Real-time monitoring"
        />
        <StatsCard 
          label="Security Level" 
          value="High" 
          icon={Lock} 
          color="bg-purple-50 text-purple-600" 
          trend="MFA & SSR Enabled"
        />
      </div>

      {/* PERMISSIONS BENTO BOX */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
            <ShieldCheck className="text-[#FF6B00]" />
            Your Permission Atoms
          </h3>
          <div className="flex flex-wrap gap-3">
            {permissions.map((perm) => (
              <span 
                key={perm} 
                className="px-4 py-2 bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl border border-gray-100 hover:border-[#FF6B00] transition-colors cursor-default"
              >
                {perm}
              </span>
            ))}
            {permissions.length === 0 && (
              <p className="text-gray-400 italic">No permissions assigned yet.</p>
            )}
          </div>
        </div>

        <div className="bg-[#FF6B00] rounded-3xl p-8 text-white shadow-xl shadow-orange-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <ShieldCheck size={120} />
          </div>
          <h3 className="text-xl font-bold mb-4 relative z-10">Security Engine</h3>
          <p className="text-white/80 mb-8 relative z-10 leading-relaxed font-inter italic">
            "Every access right is an atom. A user cannot grant what they do not hold."
          </p>
          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-3 text-sm font-bold bg-white/10 p-3 rounded-xl border border-white/20">
              <span className="w-2 h-2 bg-white rounded-full"></span>
              SSR-Only Sessions
            </div>
            <div className="flex items-center gap-3 text-sm font-bold bg-white/10 p-3 rounded-xl border border-white/20">
              <span className="w-2 h-2 bg-white rounded-full"></span>
              Grant Ceiling Active
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatsCard({ label, value, icon: Icon, color, trend }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:translate-y-[-2px] transition-all duration-200">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${color}`}>
          <Icon size={24} />
        </div>
        <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">
          Live Status
        </span>
      </div>
      <div>
        <h4 className="text-gray-500 text-sm font-bold mb-1 font-inter">{label}</h4>
        <div className="text-3xl font-extrabold tracking-tight mb-2 text-gray-900">{value}</div>
        <p className="text-xs text-gray-400 font-medium">{trend}</p>
      </div>
    </div>
  )
}
