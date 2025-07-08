import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function middleware(request) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const {
    data: { session },
  } = await supabase.auth.getSession()

  const protectedRoutes = [
    /^\/dashboard(\/.*)?$/,
    /^\/inspections(\/.*)?$/,
    /^\/locations(\/.*)?$/,
    /^\/facilities(\/.*)?$/,
    /^\/users(\/.*)?$/,
    /^\/categories(\/.*)?$/,
    /^\/incidents(\/.*)?$/,
    /^\/dvi(\/.*)?$/,
    /^\/issues(\/.*)?$/,
    /^\/organizations(\/.*)?$/,
  ];

  const pathname = request.nextUrl.pathname;

  const isProtectedRoute = protectedRoutes.some((pattern) =>
    pattern.test(pathname)
  );

  if (isProtectedRoute && !session) {
    return NextResponse.rewrite(new URL('/login', request.url))
  }

  return supabaseResponse
}
