# SEO revision — verified results and limits

## Implemented
- Unique public titles/descriptions, absolute self-canonicals and page-specific Open Graph/Twitter text on all eight main pages and dynamic service/portfolio/blog pages. Home respects saved admin SEO settings; an improved fallback applies when none exists.
- Production origin fixed to https://systivorasystems.com; canonicals strip query/slash variants without collapsing detail pages to home.
- Service and breadcrumb schema; home ProfessionalService identity; blog Article schema uses Person for named authors and Organization for agency authors. JSON-LD is escaped safely. No FAQPage rich-result markup, fabricated ratings, country pages or portfolio results were added.
- Service deliverables, clients, scope and workflow preserved; visible FAQ and portfolio links added to all nine existing service types.
- Robots preserves bot groups, applies private exclusions consistently and advertises the production sitemap.
- Existing sitemap uses public credentials/RLS, paginated published queries, fixed canonical URLs, escaped XML and source-specific timestamps only. Incomplete reads return 503 with retry/no-store, not misleading partial XML.
- Canonical redirects and SSR response security headers; private/error pages carry noindex response headers. HTML uses private/no-store.
- Bundled JPEG images converted to WebP, saving 1,145,288 bytes across those files; existing image dimensions preserved. External media and existing WebP files were not recompressed.
- Fonts self-hosted using the original families (Saira standard variable font preserves width axis); Google Fonts network stylesheet removed. Font display swap is supplied by Fontsource.
- Main-page image preloads, eager high-priority hero images, lazy decorative below-fold image, shorter opening delay and immediate first-viewport content visibility; reduced-motion behavior improved.
- Existing auth, forms, data and internal conversion tracking preserved.

## Actually run
- Clean isolated frozen-lock Bun install (initial inspection install ignored lifecycle scripts).
- Typecheck: passed.
- Node production build: passed; .output/nitro.json confirms node-server; entry .output/server/index.mjs launches on Node 22.23.5.
- All 36 automated tests across seven test files passed, including eight new SEO policy tests.
- Focused lint on new SEO/sitemap/security modules passed. Whole-source lint remains failing: inherited and unrelated issues, mostly formatting (last run: 940 findings). It is not represented as passing.
- HTTP SSR smoke with a local synthetic content provider: 19 public pages (8 main +9 services +1 portfolio detail +1 blog detail) returned 200, exactly one H1 and one correct self-canonical each.
- Missing service/project/post and unknown page returned real HTTP 404.
- robots.txt returned 200; sitemap returned 200 and parsed as XML.
- Fixture values are testing only, not production data or uploaded records. These checks do not verify the live backend, provider settings or real content.

## Still required before launch
- Hostinger plan, SSL/DNS/proxy behavior and actual deployment validation.
- Production backend env values, auth allowlists, RLS/storage audit, real form/admin/media verification and backup/rollback exercise.
- Search Console/DNS verification and sitemap submission; Bing and GA4 setup.
- Real mobile/desktop Lighthouse before/after and field Core Web Vitals. No speed scores or ranking guarantee.
- Genuine relevant service examples and owner review of seeded blog content, stats, testimonials and portfolio claims. Existing claims were retained, not certified as true.
- Uploaded private media already has a public admin-powered media route in the source; review that existing access model before production. It was not redesigned during SEO-only work.
- Existing external social/cover images were not measured/resized; inspect their share size and accessibility at launch. Share tags omit bundled image URLs rather than create placeholder URLs.

See HOSTINGER-DEPLOYMENT.md for launch instructions. This is a tested source revision, not a completed production launch.

HTTP fixture smoke can be repeated after building: `python scripts/smoke_hostinger.py` (Python 3 + beautifulsoup4; ports 8091/8092 free). It creates no production records.
