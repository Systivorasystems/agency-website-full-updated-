## Project rules

- Static site copy (process, contact fallbacks, `socialLinks`) lives in `src/lib/site-data.ts` and tech logos in `src/lib/tech.ts`; projects, blog posts, testimonials, services and company settings live in the Node API at `../backend/api` (Express + Prisma + MongoDB), read publicly through `src/lib/content.functions.ts` via `src/lib/api.ts` (published rows only). Admin screens use the same API through `src/lib/admin-api.ts` with a JWT.
- Public forms (contact, demo, newsletter) validate with the zod schemas in `src/lib/enquiry-schema.ts` and write only through the server functions in `src/lib/enquiries.functions.ts` (honeypot + per-email rate limit), so the same rules apply client and server side.
- Admin access is role-based (`ADMIN` / `SUPER_ADMIN` in the backend); the seed script creates the first admin. Never create throwaway admin accounts on the live backend without deleting them.
- Images are local WebP assets: pages use the `img` registry in `src/lib/images.ts`; backend-managed project/blog images live in `public/media/` and are referenced by URL from the database.
- All registry images are registered once in `src/lib/images.ts`; pages import `img` instead of asset paths so swaps are a one-line change.
- Shared page pieces (hero, CTA strip, process steps, cards, header, footer) live in `src/components/site/`; styling uses the tokens and `@utility` helpers in `src/styles.css` (glass, text-gradient, fade-edges) rather than ad-hoc colors.
- Colourful icons use a `Tone` name (see `src/components/site/motion.tsx`) stored with the data item (services, process steps, stack groups); `ToneIcon` and the `card-pop` hover glow read it, so colours change in data, not in pages.
- The opening logo animation (`SplashScreen`) is mounted once in the root layout; hero entrance animations wait for it via the `intro-pending` class on `<html>`.
- Conversion counts (quote/WhatsApp/email/demo clicks, form submits) go to the backend conversion-events table via `src/lib/tracking.functions.ts` and store no personal data; admin → Overview/Activity reads them.
- Public list queries that SSR-render (projects, posts) cache plain rows and are seeded from loader data via `initialData`, because there is no SSR query dehydration and icon components cannot be serialized.

- Canonical metadata uses `src/lib/seo.ts`, never request host headers, to prevent duplicate-host indexing.
- Public sitemap queries walk every API page; incomplete reads return 503 rather than partial XML.
- The Hostinger export targets Nitro node-server while preserving SSR and server-function boundaries.
- Canonical redirects and private cache/security policy live in `src/lib/http-policy.ts` and are applied at the SSR entry.
