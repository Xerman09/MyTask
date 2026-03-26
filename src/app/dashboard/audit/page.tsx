import { getAuditLogs } from "@/app/actions/permissions"

export default async function AuditPage() {
  const { logs, error } = await getAuditLogs(100)

  if (error) {
    return <div className="p-8 bg-red-50 text-red-600 rounded-xl border border-red-100 italic">Error loading audit logs: {error}</div>
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">System Audit Log</h1>
        <p className="text-sm text-gray-500 mt-1">Immutable forensic trail of all administrative actions.</p>
      </div>

      {/* Audit Table Card */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Timestamp</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Actor</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Action</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Target</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 font-inter">
              {logs?.map((log: any) => (
                <tr key={log.id} className="hover:bg-gray-50/30 transition-colors">
                  <td className="px-8 py-5 text-xs text-gray-400 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-gray-900">{log.actor?.full_name || "System"}</span>
                      <span className="text-[10px] text-gray-400">{log.actor?.email || "internal"}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider ${
                      log.action.includes('granted') ? 'bg-green-50 text-green-600' :
                      log.action.includes('revoked') ? 'bg-red-50 text-red-600' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-xs font-medium text-gray-500">
                    {log.target_type} ({log.target_id?.slice(0, 8)}...)
                  </td>
                  <td className="px-8 py-5">
                    <pre className="text-[10px] bg-gray-50 p-2 rounded-lg text-gray-400 overflow-x-auto max-w-[200px]">
                      {JSON.stringify(log.metadata, null, 2)}
                    </pre>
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
