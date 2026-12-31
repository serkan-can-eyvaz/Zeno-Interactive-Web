import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';
import { routing } from '@/i18n/routing';
import { buildCsp, createNonce } from '@/lib/csp';

const intlMiddleware = createMiddleware(routing);

/**
 * Next.js 16 "proxy" (formerly middleware):
 * 1. Generates a per-request CSP nonce and forwards the policy to Next.js.
 * 2. Runs next-intl locale negotiation / `/` → `/en` redirect.
 * 3. Attaches the CSP header to the response.
 */
export default function proxy(request: NextRequest) {
  const nonce = createNonce();
  const csp = buildCsp(nonce, process.env.NODE_ENV === 'development');

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('content-security-policy', csp);

  const response = intlMiddleware(new NextRequest(request, { headers: requestHeaders }));
  response.headers.set('content-security-policy', csp);

  return response;
}

export const config = {
  // Everything except API routes, Next internals and static files (anything with a dot).
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
