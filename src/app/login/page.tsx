import { login } from "@/app/auth/actions"
import Image from "next/image"

export default function LoginPage() {
  return (
    <main className="flex min-h-screen bg-white font-sans text-gray-900 overflow-hidden">
      {/* LEFT SIDE: Form Area */}
      <div className="flex-1 flex flex-col p-8 md:p-12 lg:p-24 justify-center items-center md:items-start max-w-2xl">
        {/* LOGO */}
        <div className="flex items-center gap-2 mb-12 self-start">
          <div className="w-10 h-10 bg-[#FF6B00] rounded-xl flex items-center justify-center p-1.5 shadow-lg shadow-orange-100">
             <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
               <path d="M12 2L2 7l10 5 10-5-10-5z" />
               <path d="M2 17l10 5 10-5" />
               <path d="M2 12l10 5 10-5" />
             </svg>
          </div>
          <span className="text-2xl font-bold tracking-tight text-gray-900">Obliq</span>
        </div>

        {/* LOGIN CARD */}
        <div className="w-full max-w-md">
          <div className="mb-10">
            <h1 className="text-4xl font-extrabold mb-3 tracking-tight">Login</h1>
            <p className="text-gray-500 text-lg">Enter your details to continue</p>
          </div>

          <form action={login} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 ml-1">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="example@email.com"
                required
                className="w-full px-5 py-4 bg-gray-50 border-gray-200 border-2 rounded-2xl focus:ring-4 focus:ring-orange-100 focus:border-[#FF6B00] transition-all outline-none text-gray-800 placeholder-gray-400"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" name="password" className="block text-sm font-semibold text-gray-700 ml-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                required
                className="w-full px-5 py-4 bg-gray-50 border-gray-200 border-2 rounded-2xl focus:ring-4 focus:ring-orange-100 focus:border-[#FF6B00] transition-all outline-none text-gray-800 placeholder-gray-400"
              />
            </div>

            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  id="remember" 
                  className="w-5 h-5 rounded border-2 border-gray-300 text-[#FF6B00] focus:ring-[#FF6B00] cursor-pointer"
                />
                <label htmlFor="remember" className="text-sm font-medium text-gray-600 group-hover:text-gray-900 cursor-pointer">
                  Remember me
                </label>
              </div>
              <button type="button" className="text-sm font-bold text-[#FF6B00] hover:text-[#e66000] transition-colors">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-[#FF6B00] text-white font-bold rounded-2xl text-lg hover:bg-[#e66000] hover:translate-y-[-2px] active:translate-y-[0px] shadow-xl shadow-orange-100 transition-all duration-200 flex items-center justify-center gap-2 group"
            >
              Login
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5 group-hover:translate-x-1 transition-transform">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>

            <div className="pt-6 text-center">
              <p className="text-gray-500 font-medium">
                Don't have an account?{" "}
                <button type="button" className="text-[#FF6B00] font-bold hover:underline transition-all">
                  Sign up
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>

      {/* RIGHT SIDE: Visual Area */}
      <div className="hidden lg:flex flex-1 relative bg-gradient-to-br from-[#FF8C38] via-[#FF6B00] to-[#E65C00] items-center justify-center p-12">
        {/* WAVE BACKGROUND OVERLAY (CSS ART) */}
        <div className="absolute inset-0 opacity-20 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.4),transparent)]"></div>
          <div className="absolute -top-20 -right-20 w-[600px] h-[600px] bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-20 w-[800px] h-[800px] bg-black/10 rounded-full blur-3xl"></div>
        </div>

        {/* DASHBOARD PREVIEW OVERLAY */}
        <div className="relative z-10 w-full max-w-3xl transform hover:scale-[1.02] transition-transform duration-700 ease-out">
          <div className="bg-white/80 backdrop-blur-2xl rounded-3xl overflow-hidden shadow-2xl border border-white/40 ring-1 ring-black/5">
             {/* SIMULATED SIDEBAR PREVIEW */}
             <div className="flex h-[500px]">
                <div className="w-56 border-r border-gray-200/50 p-6 flex flex-col gap-6">
                   <div className="w-12 h-12 bg-gray-100 rounded-xl mb-4"></div>
                   <div className="space-y-4">
                      <div className="w-full h-8 bg-gray-100 rounded-lg"></div>
                      <div className="w-[80%] h-8 bg-[#FF6B00]/10 rounded-lg border-r-4 border-[#FF6B00]"></div>
                      <div className="w-[90%] h-8 bg-gray-100 rounded-lg"></div>
                      <div className="w-full h-8 bg-gray-100 rounded-lg"></div>
                      <div className="w-[60%] h-8 bg-gray-100 rounded-lg opacity-50"></div>
                   </div>
                </div>
                {/* SIMULATED CONTENT AREA */}
                <div className="flex-1 p-8 bg-white/50 space-y-8">
                   <div className="flex justify-between items-center mb-8">
                      <div className="space-y-2">
                         <div className="w-48 h-10 bg-gray-100 rounded-xl"></div>
                         <div className="w-64 h-5 bg-gray-100/50 rounded-lg"></div>
                      </div>
                      <div className="w-14 h-14 bg-[#FF6B00] rounded-2xl shadow-lg"></div>
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="h-40 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
                         <div className="w-12 h-12 bg-orange-100 rounded-xl"></div>
                         <div className="w-24 h-6 bg-gray-200 rounded-lg"></div>
                         <div className="w-full h-4 bg-gray-100 rounded-lg"></div>
                      </div>
                      <div className="h-40 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
                         <div className="w-12 h-12 bg-blue-100 rounded-xl"></div>
                         <div className="w-24 h-6 bg-gray-200 rounded-lg"></div>
                         <div className="w-full h-4 bg-gray-100 rounded-lg"></div>
                      </div>
                   </div>
                   <div className="h-32 bg-gray-50 rounded-2xl border border-gray-100 mt-4 p-6">
                      <div className="flex gap-4">
                         <div className="w-2 h-full bg-orange-200 rounded-full"></div>
                         <div className="space-y-3 flex-1">
                            <div className="w-full h-6 bg-gray-100 rounded-lg"></div>
                            <div className="w-[40%] h-5 bg-gray-50 rounded-lg"></div>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* SUBTLE CAPTION */}
        <div className="absolute bottom-12 left-12 right-12 text-center">
           <p className="text-white/80 font-medium text-lg leading-relaxed max-w-lg mx-auto">
             Manage atomic permissions with precision. 
             <span className="block font-bold mt-1 text-white">Dynamic Permissions 2.0</span>
           </p>
        </div>
      </div>
    </main>
  )
}
