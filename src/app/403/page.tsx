import Link from "next/link"
import { ShieldAlert } from "lucide-react"

export default function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-900 font-sans">
      <div className="p-8 bg-white rounded-2xl shadow-xl max-w-md w-full text-center border border-gray-100">
        <div className="mb-6 flex justify-center">
          <div className="p-4 bg-red-50 rounded-full">
            <ShieldAlert size={48} className="text-red-500" />
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-3 text-gray-900 font-inter">403 - Forbidden</h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          You do not have the necessary permission atom to access this area. 
          Please contact your administrator if you believe this is an error.
        </p>
        <Link 
          href="/dashboard"
          className="inline-flex items-center justify-center w-full px-6 py-3 bg-[#FF6B00] text-white font-semibold rounded-xl hover:bg-[#e66000] transition-colors duration-200 shadow-lg shadow-orange-200"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  )
}
