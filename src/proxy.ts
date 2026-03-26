import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"

// Define route-to-permission mapping
const routePermissions: Record<string, string> = {
  "/dashboard": "dashboard:view",
  "/dashboard/users": "users:view",
  "/dashboard/roles": "roles:view",
  "/dashboard/permissions": "permissions:view",
  "/dashboard/leads": "leads:view",
  "/dashboard/tasks": "tasks:view",
  "/dashboard/reports": "reports:view",
  "/dashboard/audit": "audit:view",
  "/dashboard/customers": "customers:view",
  "/dashboard/settings": "settings:manage",
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // 1. Initialize Supabase SSR Client for proxy
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("❌ DEPLOYMENT BLOCKED: Supabase credentials missing in .env.local")
    return supabaseResponse
  }

  const supabase = createServerClient(
    supabaseUrl.trim(),
    supabaseAnonKey.trim(),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // 2. Refresh session and get current user
  const { data: { user } } = await supabase.auth.getUser()

  const url = new URL(request.url)
  const path = url.pathname

  // 3. PUBLIC ROUTES: Allow access without auth
  const publicRoutes = ["/login", "/auth/callback", "/403"]
  const isPublicRoute = publicRoutes.some(route => path.startsWith(route))

  if (isPublicRoute) {
    // If logged in and going to login, redirect to dashboard
    if (user && path === "/login") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
    return supabaseResponse
  }

  // 4. AUTH REQUIREMENT: Redirect to login if no user
  if (!user) {
    const redirectUrl = new URL("/login", request.url)
    redirectUrl.searchParams.set("returnTo", path)
    return NextResponse.redirect(redirectUrl)
  }

  // 5. PERMISSION GATING: Check atomic permission atoms
  // We resolve the required permission for the current path (best match)
  const requiredPermissionEntry = Object.entries(routePermissions)
    .sort((a, b) => b[0].length - a[0].length) // Sort by length for most specific route match
    .find(([route]) => path.startsWith(route))

  if (requiredPermissionEntry) {
    const [_, requiredPermission] = requiredPermissionEntry

    // Call the RPC helper function we created in Step 1
    const { data: userPermissions, error } = await supabase.rpc("get_user_permissions", {
      target_user_id: user.id,
    })

    const permissions = (userPermissions as string[]) || []

    if (error || !permissions.includes(requiredPermission)) {
      console.warn(`Access Denied: User ${user.email} lacks '${requiredPermission}' for ${path}`)
      return NextResponse.redirect(new URL("/403", request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
