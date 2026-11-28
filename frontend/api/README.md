# Systivora Node API

REST API for the Systivora site and admin panel: Express + Prisma + MongoDB, served under `/api/v1`.
The frontend (`../../frontend`) and its server functions (`../src`) call it; see `../CONNECT-BACKEND.md` for the full setup.

## Quick start
```bash
cp .env.example .env     # set MONGODB_URI (replica set), JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:generate
npm run db:push
npm run db:seed          # first admin + default settings (never overwrites an existing admin)
npm run dev              # http://localhost:5000/api/v1
```
Requires Node 20+. `npm start` runs without file watching (use this in production).

## Layout
| Path | Purpose |
|---|---|
| `src/server.js` | App setup: helmet, CORS allow-list, rate limit, static `/uploads`, routers, health checks |
| `src/config.js` | Reads and validates environment variables |
| `src/routes/public.js` | Public reads (`/services /projects /blogs /testimonials /settings`) and writes (`/contact /newsletter /tracking`) |
| `src/routes/auth.js` | `/auth` login, me, logout, forgot/reset/change password |
| `src/routes/admin.js` | `/admin` CRUD: projects, blogs, testimonials, services, settings, contacts, newsletter, analytics |
| `src/routes/media.js` | `/admin/media/image` and `/video` uploads (type + file-signature checked) |
| `src/routes/chat.js` | `/chat/completions` Gemini-backed website assistant |
| `src/lib/`, `src/middleware/` | Response envelope, validation helpers, serializers, mailer, JWT auth, error handler |
| `prisma/schema.prisma`, `prisma/seed.js` | MongoDB models and first-run seed |

## Response format
Every response is `{ "success": boolean, "message"?, "data", "meta"?: { "pagination" }, "errors"?: [{ "field", "message" }] }`,
which is what `frontend/src/lib/backend.ts` and `backend/src/api.ts` parse.
List endpoints accept `page`, `limit` (max 100) and, where noted by the admin screens, `status`, `search`, `sort`, `event`, `approved`.

## Security notes
- Admin routes need `Authorization: Bearer <jwt>`. Tokens are invalidated when the password changes or is reset.
- Login, forgot/reset password and chat are rate-limited. Public enquiry writes allow 5 messages per email per hour.
  Because the site's server functions call the API from one server IP, public limits are per email, not per IP.
- Reset tokens are stored hashed and expire after 1 hour. The forgot-password reply never reveals whether an email exists.
- Uploads are checked by MIME type **and** file signature, renamed to random names, and served with `nosniff`.
  They are saved on local disk: use persistent storage or an object store in production.
- Set `CLIENT_URLS` to the exact frontend origins in production. Never commit `.env`.

## Status of this code
Written to match the frontend's calls, syntax-checked and its validation helpers unit-tested, but **not yet run against a live
MongoDB** (it was produced without network access). Run through the checks below once before relying on it:
1. `GET /api/v1/health` and `/api/v1/health/db` return 200.
2. Sign in at `/auth`, then create a service, project, post and testimonial in `/admin`; confirm they appear on the public pages.
3. Submit the contact form, newsletter form and a demo request; confirm they show in Enquiries, Subscribers and Activity.
4. Upload an image and a video from an editor; open the returned URL.
