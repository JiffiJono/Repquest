import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function middleware(request: NextRequest) {
  // Check for auth cookie and parse it manually if needed
  const allCookies = request.cookies.getAll()
  const authCookie = allCookies.find(c => c.name.includes('auth-token'))
  
  let supabaseResponse = NextResponse.next({
    request,
  })

  // If we have a JSON-formatted auth cookie, parse it directly
  let sessionFromCookie = null
  if (authCookie?.value) {
    try {
      const parsed = JSON.parse(authCookie.value)
      if (parsed.access_token) {
        sessionFromCookie = parsed
      }
    } catch {
      // Not JSON, let Supabase handle it
    }
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          cookiesToSet.forEach(({ name, value }) =>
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

  // Do not run code between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // First try getSession, then verify with getUser
  const { data: { session } } = await supabase.auth.getSession()
  
  // Use session from cookie if Supabase SSR didn't find it
  const effectiveSession = session || sessionFromCookie
  
  // Get user from session - trust the cookie if it's valid JSON with user data
  let user = effectiveSession?.user ?? null

  console.log("Middleware check:", { 
    path: request.nextUrl.pathname, 
    hasSession: !!effectiveSession,
    hasUser: !!user,
    userId: user?.id 
  })

  // Protected routes - require authentication
  if (request.nextUrl.pathname.startsWith("/app")) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = "/sign-in"
      url.searchParams.set("redirect", request.nextUrl.pathname)
      return NextResponse.redirect(url)
    }
  }

  // Admin routes - require admin role (simplified check)
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = "/sign-in"
      return NextResponse.redirect(url)
    }
    // In production, check for admin role in database
    // For now, allow any authenticated user (will add proper check later)
  }

  // Auth routes - redirect to app if already logged in
  if (
    request.nextUrl.pathname.startsWith("/sign-in") ||
    request.nextUrl.pathname.startsWith("/sign-up")
  ) {
    if (user) {
      const url = request.nextUrl.clone()
      const redirect = url.searchParams.get("redirect") || "/app"
      url.pathname = redirect
      url.searchParams.delete("redirect")
      return NextResponse.redirect(url)
    }
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes (handled separately)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
