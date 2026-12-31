/**
 * Content-Security-Policy helpers (nonce based, per request).
 *
 * Next.js reads the CSP from the request headers set in `src/proxy.ts`, stamps the nonce on its
 * own inline/bootstrap scripts, and we pass the same nonce to our JSON-LD `<script>` tags.
 */
export function createNonce(): string {
  return Buffer.from(crypto.randomUUID()).toString('base64');
}

export function buildCsp(nonce: string, isDev: boolean): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    ...(isDev ? ["'unsafe-eval'"] : []),
  ].join(' ');

  // Inline style attributes are emitted by React/Next (style={{ ... }}), so style-src keeps
  // 'unsafe-inline'; no remote styles are allowed. Images are same-origin only (local optimizer).
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [scriptSrc],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'blob:'],
    'font-src': ["'self'"],
    'media-src': ["'self'"],
    'connect-src': isDev ? ["'self'", 'ws:', 'wss:'] : ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    'frame-src': ["'none'"],
    'manifest-src': ["'self'"],
  };

  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ');
}
