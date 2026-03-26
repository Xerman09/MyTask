export default function ReportsPage() {
  const stats = [
    { label: "New Leads", value: "+24", trend: "+12%", color: "text-orange-600" },
    { label: "Task Velocity", value: "85%", trend: "+5%", color: "text-blue-600" },
    { label: "Auth Success", value: "99.9%", trend: "stable", color: "text-green-600" },
    { label: "Audit Events", value: "1.2k", trend: "+18%", color: "text-purple-600" },
  ]

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Analytics & Reports</h1>
          <p className="text-sm text-gray-500 mt-1">Real-time performance metrics and system health indicators.</p>
        </div>
        <button className="bg-gray-100 text-gray-900 px-6 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
            <path d="M12 5v14m7-7H5" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-2">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</span>
            <div className="flex items-end justify-between">
              <span className={`text-3xl font-bold tracking-tight ${stat.color}`}>{stat.value}</span>
              <span className="text-[10px] font-bold text-gray-400 mb-1">{stat.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Large Chart Placeholder */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">Platform Activity</h3>
          <div className="flex gap-2">
            {['7d', '30d', '90d'].map(t => (
              <button key={t} className={`px-3 py-1 rounded-lg text-[10px] font-bold ${t === '30d' ? 'bg-[#FF6B00] text-white' : 'bg-gray-50 text-gray-400'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        
        <div className="h-64 bg-gray-50 rounded-2xl flex items-end justify-between p-8 gap-4 overflow-hidden relative">
           {/* Simple CSS bar chart visualization */}
           {[40, 70, 45, 90, 65, 80, 50, 85, 45, 60, 75, 55].map((h, i) => (
             <div key={i} className="flex-1 bg-orange-100 rounded-t-lg transition-all hover:bg-[#FF6B00] group relative" style={{ height: `${h}%` }}>
               <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity font-bold">
                 {h}k
               </div>
             </div>
           ))}
           <div className="absolute inset-x-8 bottom-0 h-px bg-gray-200"></div>
        </div>
        
        <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4">
           <span>Jan</span>
           <span>Jun</span>
           <span>Dec</span>
        </div>
      </div>
    </div>
  )
}
