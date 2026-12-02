import { SITE_ORIGIN } from "./site-config";

const API_ORIGIN = "https://thorough-mediumblue-mole-36.hostingersite.com";

const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${API_ORIGIN}`,
  `media-src 'self' blob: ${API_ORIGIN}`,
  `connect-src 'self' ${API_ORIGIN}`,
  "font-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");
export function canonicalRedirect(requestUrl: string): string | null {
  const url = new URL(requestUrl);
  if (!["systivorasystems.com", "www.systivorasystems.com"].includes(url.hostname)) return null;
  const api = /^\/(api|media|_serverFn|assets)(\/|$)/.test(url.pathname);
  const path = !api && url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  if (url.origin !== SITE_ORIGIN || path !== url.pathname)
    return `${SITE_ORIGIN}${path}${url.search}`;
  return null;
}
export function secureResponse(response: Response, requestUrl: string): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("Content-Security-Policy-Report-Only", CSP_REPORT_ONLY);
  const url = new URL(requestUrl);
  if (url.protocol === "https:" && url.hostname === "systivorasystems.com")
    headers.set("Strict-Transport-Security", "max-age=31536000");
  if (/^\/(admin|auth)(\/|$)/.test(url.pathname) || response.status >= 400)
    headers.set("X-Robots-Tag", "noindex, nofollow");
  if ((headers.get("Content-Type") ?? "").includes("text/html"))
    headers.set("Cache-Control", "private, no-store");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
