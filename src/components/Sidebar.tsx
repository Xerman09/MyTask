import Link from "next/link"
import { 
  LayoutDashboard, 
  Users, 
  ShieldCheck, 
  FileText, 
  History, 
  BarChart3, 
  Settings,
  ChevronDown,
  Mail,
  Calendar,
  Layers,
  CheckCircle,
  Briefcase
} from "lucide-react"

interface NavItem {
  label: string
  href: string
  icon: any
  permission: string
  children?: { label: string; href: string; permission: string }[]
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, permission: "dashboard:view" },
  { label: "Leads", href: "/dashboard/leads", icon: Briefcase, permission: "leads:view" },
  { label: "Tasks", href: "/dashboard/tasks", icon: CheckCircle, permission: "tasks:view" },
  { label: "Reports", href: "/dashboard/reports", icon: BarChart3, permission: "reports:view" },
  { label: "Users", href: "/dashboard/users", icon: Users, permission: "users:view" },
  { label: "Audit Log", href: "/dashboard/audit", icon: History, permission: "audit:view" },
  { label: "Customers", href: "/dashboard/customers", icon: Users, permission: "customers:view" },
  { label: "Settings", href: "/dashboard/settings", icon: Settings, permission: "settings:manage" },
]

export default function Sidebar({ permissions }: { permissions: string[] }) {
  // Filter top-level items by permission
  const filteredItems = NAV_ITEMS.filter(item => permissions.includes(item.permission))

  return (
    <aside className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col shadow-sm">
      {/* BRANDING */}
      <div className="p-6 mb-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#FF6B00] rounded-xl flex items-center justify-center p-1.5 shadow-lg shadow-orange-100">
           <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
             <path d="M12 2L2 7l10 5 10-5-10-5z" />
             <path d="M2 17l10 5 10-5" />
             <path d="M2 12l10 5 10-5" />
           </svg>
        </div>
        <span className="text-xl font-bold tracking-tight text-gray-900 font-inter">Obliq</span>
      </div>

      {/* NAV LINKS */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-gray-100">
        {filteredItems.map((item) => (
          <div key={item.label} className="space-y-1">
            <Link
              href={item.href}
              className="group flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-600 rounded-xl hover:bg-gray-50 hover:text-gray-900 transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                <item.icon size={20} className="text-gray-400 group-hover:text-[#FF6B00] transition-colors" />
                <span>{item.label}</span>
              </div>
              {item.children && <ChevronDown size={14} className="text-gray-400 group-hover:text-gray-900" />}
            </Link>

            {/* CHILDREN (Sub-menu) */}
            {item.children && (
              <div className="ml-9 space-y-1 mt-1">
                {item.children
                  .filter(child => permissions.includes(child.permission))
                  .map(child => (
                    <Link
                      key={child.label}
                      href={child.href}
                      className="block px-4 py-2 text-xs font-semibold text-gray-500 rounded-lg hover:bg-gray-50 hover:text-[#FF6B00] transition-colors"
                    >
                      {child.label}
                    </Link>
                  ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* FOOTER / USER INFO PLACEHOLDER */}
      <div className="p-4 border-t border-gray-50">
        <div className="flex items-center gap-3 p-2 bg-gray-50/50 rounded-2xl">
          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-[#FF6B00] font-bold">
            U
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">Example User</p>
            <p className="text-xs text-gray-500 truncate">Agent</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
