import { canonicalUrl, detailUrl, PUBLIC_PATHS } from "./site-config";
export type SitemapRow = { slug: string; updated_at?: string | null };
export const escapeXml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c] ?? c,
  );
export function buildSitemap(services: SitemapRow[], projects: SitemapRow[], posts: SitemapRow[]) {
  const entries = [
    ...PUBLIC_PATHS.map((path) => ({
      url: canonicalUrl(path),
      modified: undefined as string | undefined,
    })),
    ...(
      [
        ["services", services],
        ["portfolio", projects],
        ["blog", posts],
      ] as const
    ).flatMap(([section, rows]) =>
      rows.map((row) => ({
        url: detailUrl(section, row.slug),
        // Preserve page-specific source timestamps; never substitute sitemap generation time.
        modified:
          row.updated_at &&
          /^\d{4}-\d{2}-\d{2}T/.test(row.updated_at) &&
          !Number.isNaN(Date.parse(row.updated_at))
            ? new Date(row.updated_at).toISOString()
            : undefined,
      })),
    ),
  ];
  const seen = new Set<string>();
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .filter((e) => !seen.has(e.url) && !!seen.add(e.url))
    .map(
      (e) =>
        `  <url><loc>${escapeXml(e.url)}</loc>${e.modified ? `<lastmod>${escapeXml(e.modified)}</lastmod>` : ""}</url>`,
    )
    .join("\n")}\n</urlset>\n`;
}
