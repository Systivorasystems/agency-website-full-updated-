/** Where a library image is used. An image with any usage cannot be deleted from admin → Media, so pages never show broken pictures. */
export type MediaUse = { kind: "Project" | "Blog post" | "Testimonial"; label: string };
type Row = { label: string; urls: (string | null | undefined)[] };

export const mediaUrl = (path: string) => `/media/${path}`;

export function findMediaUses(
  path: string,
  sources: { projects: Row[]; posts: Row[]; testimonials: Row[] },
): MediaUse[] {
  const url = mediaUrl(path);
  const matches = (u: string | null | undefined) => !!u && (u === url || u.endsWith(url));
  const uses: MediaUse[] = [];
  for (const r of sources.projects)
    if (r.urls.some(matches)) uses.push({ kind: "Project", label: r.label });
  for (const r of sources.posts)
    if (r.urls.some(matches)) uses.push({ kind: "Blog post", label: r.label });
  for (const r of sources.testimonials)
    if (r.urls.some(matches)) uses.push({ kind: "Testimonial", label: r.label });
  return uses;
}

export const ALT_TEXT_MAX = 300;
