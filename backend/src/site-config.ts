export const SITE_ORIGIN = "https://systivorasystems.com";
export const PUBLIC_PATHS = [
  "/",
  "/about",
  "/services",
  "/portfolio",
  "/products",
  "/technologies",
  "/blog",
  "/contact",
  "/terms",
  "/privacy",
] as const;

export const canonicalUrl = (path: string) =>
  `${SITE_ORIGIN}${path === "/" ? "/" : "/" + path.split(/[?#]/)[0]?.replace(/^\/+|\/+$/g, "")}`;
export const detailUrl = (section: "services" | "portfolio" | "blog", slug: string) =>
  canonicalUrl(`/${section}/${encodeURIComponent(slug)}`);
