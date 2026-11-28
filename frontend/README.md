# Systivora Systems

Production website for **Systivora Systems — Innovative Tech Solutions**. The React/TanStack Start frontend talks to the REST API in `../backend/api` (Express + Prisma + MongoDB).

## Stack
- React 19 + TypeScript + TanStack Start/Router
- Nitro Node.js server output (SSR)
- Tailwind CSS and reusable UI components
- Content and admin data served by the Node API (`backend/api`) over REST (`/api/v1`)

## Local development
Requirements: Node.js `>=22.16.0 <23` and npm (or Bun).

```bash
npm install
cp .env.example .env
# API_URL / VITE_API_URL should point at the backend, e.g. http://localhost:5000/api/v1
npm run dev
```

Start the API first (`cd ../backend/api && npm run dev`, port 5000; setup in `CONNECT-BACKEND.md`). Without a reachable backend the public pages fall back to built-in content.

## Quality checks
```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run check:env
```

## Production deployment
Read [HOSTINGER-DEPLOYMENT.md](./HOSTINGER-DEPLOYMENT.md) before deploying. This project uses a Node.js server build, not a static-only export.

Environment (`.env.example` lists the names only):
- `API_URL` — server-side API base, e.g. `https://api.systivorasystems.com/api/v1`
- `VITE_API_URL` — browser-side API base, same URL. Inlined at build time, so rebuild after changing it.
- `HOST=0.0.0.0` and `PORT` (the host usually supplies `PORT`)

Never put database, SMTP, Gemini or JWT secrets in this project; they belong only in the backend environment. Never commit real credentials.

## SEO and launch
- Public canonical origin: `https://systivorasystems.com`
- Sitemap: `https://systivorasystems.com/sitemap.xml`
- Robots policy: `public/robots.txt`
- Page-level metadata and canonical URLs are maintained in the route SEO helpers.
- Submit the sitemap to Google Search Console after DNS/domain verification.
- See [SEO-VERIFICATION.md](./SEO-VERIFICATION.md) and [BRAND-AND-LAUNCH.md](./BRAND-AND-LAUNCH.md) for the final release checklist.
