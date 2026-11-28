# Systivora Systems — Hostinger deployment

Two Node.js apps: this frontend (TanStack Start SSR) and the REST API in `backend/api` (Express + Prisma + MongoDB). Deploy the API first, then point the frontend at it. MongoDB, SMTP and the Gemini key are used by the API only; none are configured here.

## Frontend (this repository)
- Node: 22.x (package engines `>=22.16.0 <23`). Pick a Node 22 runtime in hPanel.
- Install: `npm ci` (a `package-lock.json` is committed) or `bun install --frozen-lockfile`.
- Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run check:env`.
- Build: `npm run build`.
- Output: `.output/server/` plus `.output/public/`. Keep both directories together.
- Startup: `node .output/server/index.mjs` (`npm start`). Bind `HOST=0.0.0.0`; let Hostinger supply `PORT`.
- Nitro preset: `node-server`. No static export; SSR and server functions are required.
- Environment:
  - `API_URL` — backend base URL including `/api/v1`, used by server-side fetches and the sitemap.
  - `VITE_API_URL` — the same URL for browser requests. It is inlined into the client bundle at build time, so changing it requires a rebuild.
  - `HOST=0.0.0.0`, `PORT` (from host).
  - `npm run check:env` logs variable names only, never values.

## Backend (`backend/api`)
Available on Hostinger, Render, Railway or any Node 20+ host. Requirements:

1. In `backend/api`: `npm ci`, `npm run db:generate`, `npm run db:push`, then `npm start` (`node src/server.js`). Health checks: `/api/v1/health` and `/api/v1/health/db`.
2. Set the variables from `backend/api/.env.example` privately in the host dashboard: `NODE_ENV=production`, `PORT`, `MONGODB_URI` (MongoDB Atlas or any replica set), `JWT_SECRET` (32+ random characters), `JWT_EXPIRES_IN`, `BCRYPT_SALT_ROUNDS`, `CLIENT_URLS`, `FRONTEND_URL`, `UPLOAD_DIR`, `UPLOAD_BASE_URL`, `SMTP_URL`, `EMAIL_FROM`, `CONTACT_NOTIFICATION_EMAIL`, `GEMINI_API_KEY` (optional). Set `TRUST_PROXY=1` behind a single reverse proxy.
3. `CLIENT_URLS` is the CORS allow-list. It must contain the exact frontend origin(s), comma separated:
   `https://systivorasystems.com,https://www.systivorasystems.com`
   Outside production, `http://localhost:8080`, `:5173` and `:3000` are always allowed; other local ports must be added explicitly.
4. Run the seed once (`npm run db:seed`) to create the first admin and default settings. Then delete `ADMIN_PASSWORD` from the host. Add services, projects and posts from `/admin`.
5. Uploads are saved on the API server's disk (`UPLOAD_DIR`) and served from `UPLOAD_BASE_URL`; use a persistent volume or object storage so they survive redeploys. Images are limited to 8 MB (the admin forms enforce 4 MB) and videos to 100 MB.

## Go-live order
1. Deploy the backend; confirm both health endpoints return 200 over HTTPS.
2. Set `API_URL` and `VITE_API_URL` on the frontend to the backend URL, then build and start it.
3. Attach `systivorasystems.com` and `www.systivorasystems.com`; issue SSL for both.
4. Prefer hPanel/edge HTTP → HTTPS and www → non-www redirects that preserve path/query. The app has a matching one-hop redirect for recognized public hostnames; verify how Hostinger forwards protocol before relying on application redirects and avoid conflicting rules that loop.
5. HSTS is sent only when the SSR wrapper sees a canonical HTTPS request. Configure equivalent security headers at the host for static assets/robots responses.
6. Cache fingerprinted `/assets/*` for a year/immutable at the host. Do not cache admin/auth, HTML or API writes. Sitemap responses are cacheable and return 503/no-store on incomplete content reads. Apply compression once at the host/edge, not in the app.
7. Verify home, about, services and service details, portfolio and project details, products, technologies, blog and blog details, contact, newsletter/demo forms, admin login and CRUD, media, robots, sitemap, canonical tags and redirects.

## Search and measurement (external setup still required)
- Search Console: create/verify a domain property, add its exact TXT record in Hostinger DNS, submit https://systivorasystems.com/sitemap.xml, inspect home and priority services and request indexing.
- Bing Webmaster Tools: verify the domain and submit the sitemap.
- GA4: create the property and supply the actual measurement ID before integration. Internal conversion tracking (WhatsApp/email/quote/demo clicks, enquiries, subscribers) is already stored by the backend and shown in admin → Activity.
- Run mobile and desktop Lighthouse at pagespeed.web.dev after deployment and save before/after reports. No Lighthouse/PageSpeed scores are run or invented in this delivery.
- Field targets at p75: LCP <=2.5s, INP <=200ms, CLS <=0.1. At least 30 readings are needed before calling a page slow.

## Rollback
Keep a known-working source/deployment artifact and an encrypted backend backup. If launch checks fail, switch back to that deployment without destructive database changes, restore previous runtime settings and inspect server logs. Restore DNS only if it changed; preserve email DNS.
