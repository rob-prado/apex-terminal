import { NextRequest, NextResponse } from 'next/server';
import { decodeJwtPayload, SESSION_COOKIE_NAME } from './lib/auth-token';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? decodeJwtPayload(token) : null;

  if (pathname.startsWith('/reservations') && !session) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === '/login' && session) {
    return NextResponse.redirect(new URL('/reservations', request.url));
  }

  if (pathname === '/') {
    const target = session ? '/reservations' : '/login';
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/login', '/reservations/:path*'],
};
