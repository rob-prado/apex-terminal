import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/auth-token';

function buildLogoutResponse(request: NextRequest): NextResponse {
  const loginUrl = new URL('/login', request.url);
  const reason = request.nextUrl.searchParams.get('reason');

  if (reason) {
    loginUrl.searchParams.set('reason', reason);
  }

  const response = NextResponse.redirect(loginUrl, { status: 303 });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}

export async function GET(request: NextRequest) {
  return buildLogoutResponse(request);
}

export async function POST(request: NextRequest) {
  return buildLogoutResponse(request);
}
