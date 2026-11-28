# Systivora Systems — Brand, QA and Launch Checklist

This checklist distinguishes code already present in this source package from steps that require the owner's hosting, domain, Google or backend accounts. A source ZIP cannot perform account-side verification or publish a live site.

## 1. Branding
- [x] Use the supplied Systivora Systems logo artwork for the site mark.
- [x] Refresh `public/favicon.png` and `public/favicon.ico` from the supplied emblem.
- [x] Add the full supplied artwork at `public/systivora-logo.png`.
- [x] Set a default Systivora Systems browser title and description.
- [ ] After deployment, verify the browser tab icon and social preview on real devices.

## 2. Builder branding and default links
- [x] Replace builder-oriented starter README with Systivora Systems project and deployment documentation.
- [x] Remove the builder-specific advisory block from the developer notes.
- [x] Keep public brand text and assets Systivora Systems branded.
- [!] Keep the JWT admin auth, backend API client and server functions. The code uses them; removing packages or adapters without replacing their functionality would break login, admin, forms or backend requests.

## 3. SEO
- [x] Canonical production origin is `https://systivorasystems.com`.
- [x] Shared page SEO helper emits page title, description, Open Graph, Twitter metadata and canonical link.
- [x] Dynamic `/sitemap.xml` route includes published service, portfolio and blog detail URLs.
- [x] `public/robots.txt` allows public crawling, disallows admin/auth/reset routes and declares the sitemap.
- [x] Add a default title and description at the root as a fallback.
- [ ] Verify the domain in Google Search Console using the exact DNS TXT value Google supplies.
- [ ] Submit `https://systivorasystems.com/sitemap.xml` in Search Console.
- [ ] Inspect key URLs and request indexing; indexing is controlled by Google, not guaranteed by source code.
- [ ] Add a real GA4 measurement ID only if analytics is wanted and consent/privacy requirements are handled.

## 4. Website functionality
- [x] Preserve existing page routes, shared navigation/footer, enquiry/newsletter/demo flows, WhatsApp/email links and admin screens.
- [x] Preserve existing conversion click tracking and server-side enquiry handling.
- [ ] Run live end-to-end tests for every CTA, form submission, email link and WhatsApp link after adding production environment variables.
- [ ] Verify every public and nested route against production content; check for 404s and console errors.

## 5. Security and admin
- [x] Admin uses JWT auth against the Node API in `backend/api` (`ADMIN` role); no database or storage keys exist in the frontend.
- [x] `.env.example` contains variable names only, no credentials.
- [x] Database schema, migrations and media limits are owned by the backend; this delivery makes no destructive schema changes.
- [ ] In the backend host, set every `.env.example` variable privately, restrict `CLIENT_URLS` to the real frontend origins and remove `SEED_ADMIN_*` after the first seed.
- [ ] Never put database, JWT, SMTP or Gemini secrets in this frontend's variables; only `API_URL`/`VITE_API_URL` are public-facing.

## 6. Responsive design
- [x] Preserve existing responsive layouts and shared UI components.
- [ ] Test the home page, all content pages, forms, menus and admin on real mobile, tablet and desktop viewport sizes.

## 7. Performance and links
- [x] Preserve existing asset handling, route-level loading and production Node server setup.
- [ ] Run Lighthouse/PageSpeed on the deployed domain for mobile and desktop.
- [ ] Check image loading, font loading, console/network errors and all internal/external links.
- [ ] Configure host caching for fingerprinted `/assets/*` only; do not cache admin/auth HTML or API writes.

## 8. Domain and SSL
- [x] Canonical host configured in application SEO as `systivorasystems.com`.
- [ ] Attach `systivorasystems.com` and `www.systivorasystems.com` in the hosting control panel.
- [ ] Point DNS records to the hosting provider's supplied targets; retain mail MX records.
- [ ] Issue and validate SSL for both hostnames.
- [ ] Verify HTTP → HTTPS and www → non-www redirects do not loop and preserve paths/query strings.

## 9. Final production test
- [ ] Check home, about, services, service details, portfolio, project details, products, technologies, blog, blog details and contact.
- [ ] Check login, admin roles, media upload, enquiries, subscribers, activity and demo requests with real production credentials.
- [ ] Check `/robots.txt`, `/sitemap.xml`, canonical tags and response headers.
- [ ] Back up the current deployment and database before cutover.

## 10. Publish LIVE
- [ ] Deploy the Node.js build using the exact commands and runtime described in `HOSTINGER-DEPLOYMENT.md`.
- [ ] Set private environment variables and confirm the server starts successfully.
- [ ] Complete all production checks above before announcing the site live.

**Important:** The source package contains code changes only. DNS, Google verification, backend hosting settings, SSL issuance, live database access and hosting publication require access to the owner's external accounts. No live deployment or account-side change is claimed here.
