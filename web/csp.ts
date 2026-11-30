// The Content-Security-Policy of the built app. Nothing inline, nothing from another
// origin, and the browser may only talk to the API. `frame-ancestors` cannot be set from
// a <meta> tag, so the servers send it as a header (nginx.conf, vercel.json).
export function contentSecurityPolicy(apiUrl: string): string {
  const apiOrigin = new URL(apiUrl).origin;
  return [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self'",
    `connect-src ${apiOrigin}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
}
