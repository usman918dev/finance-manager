import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale } from './i18n';
import { verifySessionToken, COOKIE_NAME } from './lib/auth/jwt';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',
});

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Let API and static files pass through directly
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/icons') ||
    pathname === '/manifest.json' ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt'
  ) {
    return NextResponse.next();
  }

  // Extract locale from pathname (e.g. /en/... or /ur/...)
  const segments = pathname.split('/').filter(Boolean);
  const currentLocale = locales.includes(segments[0] as any) ? segments[0] : defaultLocale;
  const pathWithoutLocale = locales.includes(segments[0] as any)
    ? '/' + segments.slice(1).join('/')
    : pathname;

  // Read session token
  const token =
    request.cookies.get(COOKIE_NAME)?.value ||
    request.cookies.get('next-auth.session-token')?.value ||
    request.cookies.get('__Secure-next-auth.session-token')?.value;

  const session = token ? await verifySessionToken(token) : null;

  // Check login route
  const isLoginPage = pathWithoutLocale === '/login' || pathWithoutLocale === '/login/';
  if (isLoginPage) {
    if (session) {
      // Redirect already logged in user to their dashboard
      const targetRole = session.role === 'admin' ? 'admin' : session.role === 'munshi' ? 'munshi' : 'salesman';
      return NextResponse.redirect(new URL(`/${currentLocale}/${targetRole}/dashboard`, request.url));
    }
    return intlMiddleware(request);
  }

  // Protected route prefixes
  const protectedPrefixes = ['/admin', '/munshi', '/salesman'];
  const isProtected = protectedPrefixes.some((p) => pathWithoutLocale.startsWith(p));

  if (isProtected) {
    if (!session) {
      const loginUrl = new URL(`/${currentLocale}/login`, request.url);
      loginUrl.searchParams.set('callbackUrl', request.url);
      return NextResponse.redirect(loginUrl);
    }

    // Role-based authorization
    if (pathWithoutLocale.startsWith('/admin') && session.role !== 'admin') {
      const targetRole = session.role === 'munshi' ? 'munshi' : 'salesman';
      return NextResponse.redirect(new URL(`/${currentLocale}/${targetRole}/dashboard`, request.url));
    }

    if (pathWithoutLocale.startsWith('/munshi') && session.role !== 'munshi' && session.role !== 'admin') {
      return NextResponse.redirect(new URL(`/${currentLocale}/salesman/dashboard`, request.url));
    }

    if (pathWithoutLocale.startsWith('/salesman') && session.role !== 'salesman' && session.role !== 'admin') {
      return NextResponse.redirect(new URL(`/${currentLocale}/munshi/dashboard`, request.url));
    }
  }

  // Handle root redirect to role dashboard or login
  if (pathWithoutLocale === '' || pathWithoutLocale === '/') {
    if (session) {
      const targetRole = session.role === 'admin' ? 'admin' : session.role === 'munshi' ? 'munshi' : 'salesman';
      return NextResponse.redirect(new URL(`/${currentLocale}/${targetRole}/dashboard`, request.url));
    } else {
      return NextResponse.redirect(new URL(`/${currentLocale}/login`, request.url));
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|manifest.json|icons).*)',
    '/',
  ],
};
