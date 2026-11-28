import { createFileRoute } from "@tanstack/react-router";
import { apiGetAllResult, type ApiBlog, type ApiProject, type ApiService } from "@backend/api";
import { buildSitemap } from "@backend/sitemap";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [services, projects, posts] = await Promise.all([
          apiGetAllResult<ApiService>("/services"),
          apiGetAllResult<ApiProject>("/projects"),
          apiGetAllResult<ApiBlog>("/blogs"),
        ]);

        // Incomplete data must not be published as partial XML; retry after the backend recovers.
        if (!services.complete || !projects.complete || !posts.complete) {
          return new Response("Sitemap temporarily unavailable", {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "no-store",
              "Retry-After": "300",
            },
          });
        }

        const xml = buildSitemap(
          services.rows.map((s) => ({ slug: s.slug })),
          projects.rows.map((p) => ({ slug: p.slug })),
          posts.rows.map((p) => ({ slug: p.slug, updated_at: p.updatedAt ?? p.publishedAt })),
        );

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300, s-maxage=3600",
          },
        });
      },
    },
  },
});
