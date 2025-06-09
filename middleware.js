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
    '/dashboard/:path*',
    '/inspections/:path*',
    '/locations/:path*',
    '/facilities/:path*',
    '/users/:path*',
  ]

  const isProtectedRoute = protectedRoutes.some(route =>
    request.nextUrl.pathname.startsWith(route)
  )

  if (isProtectedRoute && !session) {
    return NextResponse.rewrite(new URL('/login', request.url))
  }

  return supabaseResponse
}


// import { createServerClient } from '@supabase/ssr';
// import { NextResponse } from 'next/server';

// export async function middleware(request) {
//   const maintenanceMode = true;
//   const maintenancePath = '/maintenance';
//   const pathname = request.nextUrl.pathname;

//   // Allow static files (e.g., CSS, JS, images, fonts)
//   const isStaticAsset = pathname.match(/^\/(_next|favicon\.ico|images|fonts|public|css)\/?/);
//   const isMaintenancePage = pathname.startsWith(maintenancePath);

//   // Don't block static files or the maintenance page
//   if (maintenanceMode && !isStaticAsset && !isMaintenancePage) {
//     return NextResponse.rewrite(new URL(maintenancePath, request.url));
//   }

//   let supabaseResponse = NextResponse.next({ request });

//   const supabase = createServerClient(
//     process.env.NEXT_PUBLIC_SUPABASE_URL,
//     process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
//     {
//       cookies: {
//         getAll() {
//           return request.cookies.getAll();
//         },
//         setAll(cookiesToSet) {
//           cookiesToSet.forEach(({ name, value, options }) =>
//             request.cookies.set(name, value)
//           );
//           supabaseResponse = NextResponse.next({ request });
//           cookiesToSet.forEach(({ name, value, options }) =>
//             supabaseResponse.cookies.set(name, value, options)
//           );
//         },
//       },
//     }
//   );

//   const {
//     data: { session },
//   } = await supabase.auth.getSession();

//   const protectedRoutes = [
//     '/dashboard/:path*',
//     '/inspections/:path*',
//     '/locations/:path*',
//     '/facilities/:path*',
//     '/users/:path*',
//   ];

//   const isProtectedRoute = protectedRoutes.some(route =>
//     pathname.startsWith(route.replace('/:path*', ''))
//   );

//   if (isProtectedRoute && !session) {
//     return NextResponse.rewrite(new URL('/login', request.url));
//   }

//   return supabaseResponse;
// }
