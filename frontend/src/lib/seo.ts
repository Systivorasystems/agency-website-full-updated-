import { img } from "./images";
import { SITE_ORIGIN, PUBLIC_PATHS, canonicalUrl, detailUrl } from "@backend/site-config";
export { SITE_ORIGIN, PUBLIC_PATHS, canonicalUrl, detailUrl };

/** Default social preview for each static page; detail pages pass their own image. */
const HERO_BY_PATH: Record<string, string> = {
  "/": img.homeHero,
  "/about": img.aboutHero,
  "/services": img.servicesHero,
  "/portfolio": img.portfolioHero,
  "/products": img.productsHero,
  "/technologies": img.technologiesHero,
  "/blog": img.blogHero,
  "/contact": img.contactHero,
  "/terms": img.homeHero,
  "/privacy": img.homeHero,
};
export const jsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}
export function pageHead(path: string, title: string, description: string, image?: string) {
  // Social crawlers need an absolute URL; site images are served from the same canonical origin.
  const key = path.split(/[?#]/)[0]?.replace(/\/+$/, "") || "/";
  const source =
    image ??
    HERO_BY_PATH[key] ??
    (key.startsWith("/portfolio/")
      ? img.portfolioHero
      : key.startsWith("/blog/")
        ? img.blogHero
        : key.startsWith("/services/")
          ? img.servicesHero
          : undefined);
  const share = source
    ? /^https:\/\//.test(source)
      ? source
      : source.startsWith("/") && !source.startsWith("//")
        ? `${SITE_ORIGIN}${source}`
        : undefined
    : undefined;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl(path) },
      { property: "og:site_name", content: "Systivora Systems" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(share
        ? [
            { property: "og:image", content: share },
            { property: "og:image:alt", content: title },
            { name: "twitter:image", content: share },
            { name: "twitter:image:alt", content: title },
          ]
        : []),
    ],
    links: [{ rel: "canonical", href: canonicalUrl(path) }],
  };
}
