import { describe, it, expect } from "vitest";
import { canonicalUrl, detailUrl, jsonLd, pageHead, PUBLIC_PATHS } from "@/lib/seo";
import { buildSitemap } from "@backend/sitemap";
import { canonicalRedirect, secureResponse } from "@backend/http-policy";
describe("Production SEO rules", () => {
  it("uses canonical non-www self URLs on all public pages", () => {
    for (const path of PUBLIC_PATHS)
      expect(pageHead(path, path, "description").links[0]?.href).toBe(
        `https://systivorasystems.com${path}`,
      );
    expect(detailUrl("services", "web-development")).toBe(
      "https://systivorasystems.com/services/web-development",
    );
    expect(detailUrl("portfolio", "example")).toBe(
      "https://systivorasystems.com/portfolio/example",
    );
    expect(detailUrl("blog", "example")).toBe("https://systivorasystems.com/blog/example");
  });
  it("canonicalizes query and slash variants to the page itself", () => {
    expect(canonicalUrl("/contact/?service=seo")).toBe("https://systivorasystems.com/contact");
  });
  it("redirects HTTP and www in one hop preserving path and query", () => {
    expect(canonicalRedirect("http://www.systivorasystems.com/services/?utm_source=x")).toBe(
      "https://systivorasystems.com/services?utm_source=x",
    );
    expect(canonicalRedirect("https://systivorasystems.com/about/")).toBe(
      "https://systivorasystems.com/about",
    );
    expect(canonicalRedirect("http://localhost:8080/about")).toBeNull();
  });
  it("gives every public page an absolute social preview image", () => {
    for (const path of PUBLIC_PATHS) {
      const meta = pageHead(path, path, "description").meta as Array<Record<string, string>>;
      const image = meta.find((m) => m["property"] === "og:image")?.["content"];
      expect(image).toMatch(/^https:\/\/systivorasystems\.com\//);
    }
    const post = pageHead("/blog/example", "Post", "Description", "/media/blog/post.webp");
    const postImage = (post.meta as Array<Record<string, string>>).find(
      (m) => m["property"] === "og:image",
    )?.["content"];
    expect(postImage).toBe("https://systivorasystems.com/media/blog/post.webp");
  });

  it("uses only page-specific timestamps, never generation time", () => {
    const xml = buildSitemap(
      [{ slug: "web-development", updated_at: "2026-11-01T09:00:00Z" }],
      [],
      [{ slug: "post", updated_at: "invalid" }],
    );
    expect(xml.match(/<lastmod>/g)?.length).toBe(1);
    expect(xml).toContain("<lastmod>2026-11-01T09:00:00.000Z</lastmod>");
    expect(buildSitemap([], [], [])).not.toContain("lastmod");
  });
  it("excludes private paths and duplicates from the sitemap", () => {
    const xml = buildSitemap([{ slug: "web-development" }, { slug: "web-development" }], [], []);
    expect(xml.match(/<url>/g)?.length).toBe(PUBLIC_PATHS.length + 1);
    expect(xml).not.toContain("/admin");
    expect(xml).not.toContain("/auth");
    expect(xml).not.toContain("/reset-password");
  });
  it("escapes slugs and JSON-LD safely", () => {
    expect(buildSitemap([{ slug: "a&b" }], [], [])).toContain("a%26b");
    expect(jsonLd({ value: "</script>" })).not.toContain("</script>");
    expect(JSON.parse(jsonLd({ value: "</script>" })).value).toBe("</script>");
  });
  it("keeps private pages and errors out of indexing and shared HTML caches", () => {
    const admin = secureResponse(
      new Response("private", { headers: { "Content-Type": "text/html" } }),
      "https://systivorasystems.com/admin",
    );
    expect(admin.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    expect(admin.headers.get("Cache-Control")).toBe("private, no-store");
    expect(
      secureResponse(
        new Response(null, { status: 404 }),
        "https://systivorasystems.com/missing",
      ).headers.get("X-Robots-Tag"),
    ).toContain("noindex");
  });
  it("enables HSTS only on canonical HTTPS responses", () => {
    expect(
      secureResponse(new Response(), "http://systivorasystems.com/").headers.has(
        "Strict-Transport-Security",
      ),
    ).toBe(false);
    expect(
      secureResponse(new Response(), "https://systivorasystems.com/").headers.get(
        "Strict-Transport-Security",
      ),
    ).toBe("max-age=31536000");
  });
});
