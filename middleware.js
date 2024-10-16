import { NextResponse } from 'next/server';

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get('next-auth.session-token'); // Check the correct cookie

  const protectedRoutes = ['/dashboard', '/inspections', '/locations', '/facilities', '/users'];

  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  // Redirect if the route is protected and no token is present
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return NextResponse.next();
}
