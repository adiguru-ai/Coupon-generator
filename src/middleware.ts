import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || 'couponhub-super-secret-jwt-key-2026-very-secure'
);

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('session-token')?.value;
  const { pathname } = request.nextUrl;

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isProtectedCustomer = pathname.startsWith('/customer');
  const isProtectedBusiness = pathname.startsWith('/business');
  const isProtectedAdmin = pathname.startsWith('/admin');

  let payload: any = null;
  if (token) {
    try {
      const { payload: decoded } = await jwtVerify(token, SECRET_KEY);
      payload = decoded;
    } catch (err) {
      // Token invalid/expired - session is cleared
    }
  }

  // Redirect if trying to access auth pages but already logged in
  if (isAuthPage && payload) {
    if (payload.role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    } else if (payload.role === 'MERCHANT') {
      return NextResponse.redirect(new URL('/business/dashboard', request.url));
    } else {
      return NextResponse.redirect(new URL('/customer/dashboard', request.url));
    }
  }

  // Redirect to login if accessing protected routes without being logged in
  if ((isProtectedCustomer || isProtectedBusiness || isProtectedAdmin) && !payload) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect if role is unauthorized for the specific section
  if (payload) {
    if (isProtectedAdmin && payload.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (isProtectedBusiness && payload.role !== 'MERCHANT') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (isProtectedCustomer && payload.role !== 'CUSTOMER') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/register',
    '/customer/:path*',
    '/business/:path*',
    '/admin/:path*',
  ],
};
