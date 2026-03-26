export default function LeadsPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Leads & Opportunities</h1>
          <p className="text-sm text-gray-500 mt-1">Track and manage potential customer conversions.</p>
        </div>
        <button className="bg-[#FF6B00] text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-orange-100 opacity-50 cursor-not-allowed">
          + Import Leads
        </button>
      </div>

      <div className="bg-white rounded-3xl border-2 border-dashed border-gray-100 p-20 flex flex-col items-center text-center justify-center space-y-4">
         <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300">
           <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
             <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 11-8 0 4 4 0 018 0zm12 5h.01M20 12h.01M22 12h.01M18 12h.01" />
           </svg>
         </div>
         <div className="max-w-xs">
           <h3 className="text-lg font-bold text-gray-900 tracking-tight">No Leads Found</h3>
           <p className="text-xs text-gray-400 font-medium leading-relaxed mt-1">
             Your lead pipeline is currently empty. Start importing leads or integrate with your CRM to populate this view.
           </p>
         </div>
         <button className="text-[#FF6B00] text-sm font-black uppercase tracking-widest hover:underline pt-2">
           Sync with CRM
         </button>
      </div>
    </div>
  )
}
