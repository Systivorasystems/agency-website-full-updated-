# Connecting this frontend to the Node API

The site talks to a Node/Express API at `/api/v1`. Its source code is **included in this project** at
`backend/api/` (Express + Prisma + MongoDB). The original ASP.NET Core project and any deployed API are unchanged.

```
systivora/
  frontend/      <- the website + admin panel (this folder's docs refer to it)
  backend/
    src/         <- server functions that call the API
    api/         <- the REST API server itself (run this separately)
```

## Local

1. In `backend/api/`, copy `.env.example` to `.env` and set:
   - `MONGODB_URI` to a **non-production** MongoDB. Prisma needs a **replica set** (MongoDB Atlas always is one).
     For a local MongoDB start `mongod --replSet rs0`, run `rs.initiate()` once in `mongosh`, then use
     `mongodb://localhost:27017/systivora?replicaSet=rs0`.
   - `JWT_SECRET` to a random string (32+ characters).
   - `ADMIN_EMAIL` and a new `ADMIN_PASSWORD` (8+ characters with upper-case, lower-case and a number) for the first admin.
2. In `backend/api/` run `npm install`, `npm run db:generate`, `npm run db:push`, `npm run db:seed`, then `npm run dev`.
   The API listens at `http://localhost:5000/api/v1` (check `/api/v1/health` and `/api/v1/health/db`).
   Local media is stored under `UPLOAD_DIR` (default: `uploads`) and served from `UPLOAD_BASE_URL`. Images are limited to 8 MB;
   Video Editing samples accept MP4, WebM or MOV up to 100 MB. (The admin forms also enforce 4 MB for images.)
   Configure durable object storage and a matching public media URL before deploying this local upload setup to production.
3. The frontend `.env` already points `API_URL` and `VITE_API_URL` at that local URL. From the project root run `npm install`
   and `npm run dev` (`http://localhost:8080`). Sign in at `/auth`; the admin panel is `/admin`.
   Shortcut from the root: `npm run api:dev` starts the API.
4. Configure `SMTP_URL` and `EMAIL_FROM` in the API `.env` to enable password reset emails and enquiry notifications
   (`CONTACT_NOTIFICATION_EMAIL`). For Gmail, use a Google App Password (not your regular Gmail password); an SMTP URL looks like
   `smtp://EMAIL%40gmail.com:APP_PASSWORD@smtp.gmail.com:587`. Replace the placeholders, remove spaces from the App Password,
   and never commit it. The reset page is `/auth/reset-password`. Without SMTP in development, the reset link is printed in the API console.
5. To enable the website AI chatbot, set `GEMINI_API_KEY` in the API `.env` and optionally choose `GEMINI_MODEL`
   (defaults to the free-tier `gemini-3.1-flash-lite`), then restart the API. Prefer creating a key in
   [Google AI Studio](https://aistudio.google.com/apikey). Google rejects unrestricted standard keys; if using a Google Cloud key,
   restrict it to the Generative Language API and make sure that API is enabled. Never put the key in frontend `.env` or a `VITE_`
   variable. Chat messages are sent to Google Gemini; check current quotas and terms for your project.

The MongoDB database starts empty (`db:seed` only creates the admin and default contact settings); it does not copy data from SQL Server,
PostgreSQL, or the deployed API. Add services, projects and posts from `/admin`. Do not point local commands at production.

## Production (Hostinger)

- The existing deployed API remains unchanged. Do not switch production to the new Node service until its MongoDB database, data migration,
  email delivery, CORS, and admin login have been validated separately.
- API: deploy `backend/api` as its own Node.js app (`npm ci`, `npm run db:generate`, `npm run db:push`, `npm start`), with `NODE_ENV=production`
  and `CLIENT_URLS` set to the exact frontend origins (it is the CORS allow-list). See `backend/api/README.md`.
- Frontend: set `API_URL` and `VITE_API_URL` to the deployed API, e.g. `https://api.systivorasystems.com/api/v1`,
  then **rebuild** (`VITE_API_URL` is baked into the client bundle). See `HOSTINGER-DEPLOYMENT.md`.

## What comes from the backend

Services, projects, blog posts, testimonials, settings (contact, social, SEO, home wording, company numbers),
contact/demo enquiries, newsletter, conversion tracking, admin CRUD, local image/video uploads, activity, AI chat.
If the backend is off, public pages still render with the built-in content.
