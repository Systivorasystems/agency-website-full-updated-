# Systivora Backend

Server-side layer of the project. This folder has NO imports from `frontend/`.

## Contents
| Path | Purpose |
|---|---|
| src/api.ts | HTTP client for the REST API (`/api/v1`): apiGet / apiPost / apiGetAll, error types, chatbot call |
| src/content.functions.ts | Server functions: projects, blogs, services, testimonials, site settings, stats |
| src/enquiries.functions.ts | Server functions: contact/demo enquiry + newsletter subscribe (validation, rate-limit messages) |
| src/tracking.functions.ts, tracking.server.ts | Conversion/click tracking |
| src/origin.functions.ts | Request origin helper |
| src/http-policy.ts | Canonical redirect + security headers |
| src/error-capture.ts, error-page.ts | SSR error capture and fallback error page |
| src/sitemap.ts, site-config.ts | Sitemap builder, site origin and public paths |
| src/enquiry-schema.ts, tracking-schema.ts, service-types.ts | Zod schemas / shared types |
| drizzle/, drizzle.config.ts | Database schema + migrations (Postgres) |
| supabase/ | Supabase project config |
| api/ | The REST API server (Express + Prisma + MongoDB), run separately |

## REST endpoints these files call (`API_URL`)
GET /services, /projects, /blogs, /testimonials, /settings
POST /contact, /newsletter, /newsletter/unsubscribe, /tracking, /chat/completions
Admin screens (frontend/src/lib/backend.ts) also use auth, CRUD, upload and activity endpoints.

## The REST API server
The Node/Express + Prisma + MongoDB server that answers these endpoints (`Systivora.Node.Api`) lives in
[`api/`](api/README.md). It is a separate app with its own `package.json` and is **not** part of the npm workspace.
Setup steps: CONNECT-BACKEND.md.

## Used by
`frontend/` imports this folder through the `@backend/*` alias (frontend/tsconfig.json, vitest.config.ts).
