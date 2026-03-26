export default function TasksPage() {
  const tasks = [
    { id: 1, title: "Review User Permissions", priority: "High", status: "In Progress" },
    { id: 2, title: "Audit Q1 Logs", priority: "Medium", status: "Pending" },
    { id: 3, title: "Synchronize CRM Data", priority: "Low", status: "Done" },
  ]

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Tasks & Workflow</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your team's operational goals and deadlines.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tasks.map((task) => (
          <div key={task.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group hover:border-[#FF6B00]/30 transition-all">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                task.status === 'Done' ? 'bg-green-50 text-green-500' : 
                task.priority === 'High' ? 'bg-orange-50 text-[#FF6B00]' : 'bg-gray-50 text-gray-400'
              }`}>
                {task.status === 'Done' ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-5 h-5">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <div className="w-2 h-2 rounded-full bg-current"></div>
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-gray-900 tracking-tight">{task.title}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{task.priority} Priority</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                task.status === 'Done' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'
              }`}>
                {task.status}
              </span>
              <button className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-300 group-hover:text-gray-600 transition-colors">
                 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                   <path d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                 </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
