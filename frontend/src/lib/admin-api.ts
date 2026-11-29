import { adminList, adminRequest, adminRequestPage, ApiError } from "./backend";
import type { ConversionEvent } from "@backend/tracking-schema";

/* ---------- Shared helpers ---------- */

const blank = (v: string | null | undefined) => (v && v.trim() ? v : null);

const CATEGORY_LABELS: Record<string, string> = {
  WEB_DEVELOPMENT: "Web Apps",
  ECOMMERCE: "E-Commerce",
  WORDPRESS: "Websites",
  UI_UX_DESIGN: "Websites",
  GRAPHIC_DESIGN: "Websites",
  VIDEO_EDITING: "Websites",
  SEO: "Websites",
  MAINTENANCE: "Websites",
  OTHER: "Websites",
};
const CATEGORY_ENUMS: Record<string, string> = {
  "Web Apps": "WEB_DEVELOPMENT",
  "E-Commerce": "ECOMMERCE",
  Dashboards: "WEB_DEVELOPMENT",
  Websites: "WORDPRESS",
};
const toCsv = (path: string, params: Record<string, string | number | undefined>) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `${path}?${qs}` : path;
};

/* ---------- Projects ---------- */

type ApiProject = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription?: string;
  category: string;
  categoryLabel: string | null;
  subtitle: string;
  summary: string | null;
  challenge: string | null;
  solution: string | null;
  features: string[];
  role: string | null;
  outcome: string | null;
  gallery: string[];
  tags: string[];
  icon: string;
  tone: string;
  stage: string;
  workType: string | null;
  imageAlt: string | null;
  thumbnailUrl: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  serviceSlug: string | null;
  videoUrl: string | null;
  isFeatured: boolean;
  status: "DRAFT" | "PUBLISHED";
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  completedAt: string | null;
  technologies: { name: string }[];
};

export type ProjectDraft = {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  category: string;
  status: string;
  work_type: string | null;
  icon: string;
  tone: string;
  tags: string[];
  image_url: string;
  image_alt: string;
  gallery: string[];
  live_url: string;
  repo_url: string;
  service_slug: string;
  video_url: string;
  summary: string;
  challenge: string;
  solution: string;
  features: string[];
  role: string;
  outcome: string;
  published: boolean;
  sort_order: number;
};

const toProjectDraft = (p: ApiProject): ProjectDraft => ({
  id: p.id,
  title: p.title,
  slug: p.slug,
  subtitle: p.subtitle || p.shortDescription,
  category: p.categoryLabel || CATEGORY_LABELS[p.category] || "Websites",
  status: p.stage.toLowerCase(),
  work_type: p.workType ? p.workType.toLowerCase() : null,
  icon: p.icon || "globe",
  tone: p.tone,
  tags: p.tags.length ? p.tags : p.technologies.map((t) => t.name),
  image_url: p.thumbnailUrl ?? "",
  image_alt: p.imageAlt ?? "",
  gallery: p.gallery,
  live_url: p.liveUrl ?? "",
  repo_url: p.githubUrl ?? "",
  service_slug: p.serviceSlug ?? "",
  video_url: p.videoUrl ?? "",
  summary: p.summary ?? p.shortDescription,
  challenge: p.challenge ?? "",
  solution: p.solution ?? "",
  features: p.features,
  role: p.role ?? "",
  outcome: p.outcome ?? "",
  published: p.status === "PUBLISHED",
  sort_order: p.sortOrder,
});

export async function listAdminProjects() {
  const rows = await adminList<ApiProject>("/admin/projects", { sort: "order" });
  return { rows, drafts: rows.map(toProjectDraft) };
}

export async function listProjectDrafts() {
  return (await listAdminProjects()).drafts;
}

function projectPayload(d: ProjectDraft, original?: ApiProject) {
  const summary = d.summary.trim();
  const short = summary || d.subtitle.trim() || d.title.trim();
  const payload: Record<string, unknown> = {
    title: d.title.trim(),
    slug: d.slug.trim(),
    subtitle: d.subtitle.trim(),
    category: CATEGORY_ENUMS[d.category] ?? "OTHER",
    categoryLabel: d.category,
    status: d.published ? "PUBLISHED" : "DRAFT",
    stage: d.status.toUpperCase(),
    workType: d.work_type ? d.work_type.toUpperCase() : null,
    icon: d.icon,
    tone: d.tone,
    tags: d.tags.map((t) => t.trim()).filter(Boolean),
    thumbnailUrl: blank(d.image_url),
    imageAlt: blank(d.image_alt),
    gallery: d.gallery.filter(Boolean),
    liveUrl: blank(d.live_url),
    githubUrl: blank(d.repo_url),
    serviceSlug: blank(d.service_slug),
    videoUrl: blank(d.video_url),
    summary: blank(summary),
    challenge: blank(d.challenge),
    solution: blank(d.solution),
    features: d.features.map((f) => f.trim()).filter(Boolean),
    role: blank(d.role),
    outcome: blank(d.outcome),
    sortOrder: Number(d.sort_order) || 0,
  };
  if (!original) {
    payload["shortDescription"] = short;
    payload["fullDescription"] = summary.length >= 20 ? summary : `${short} — ${d.title}`.trim();
  } else {
    payload["shortDescription"] = short;
    if (summary.length >= 20) payload["fullDescription"] = summary;
    payload["isFeatured"] = original.isFeatured;
    payload["completedAt"] = original.completedAt;
    payload["seoTitle"] = original.seoTitle;
    payload["seoDescription"] = original.seoDescription;
    payload["technologies"] = original.technologies.map((t) => t.name);
  }
  return payload;
}

export async function saveProject(draft: ProjectDraft, original?: ApiProject) {
  if (draft.id) {
    const existing = original ?? (await adminRequest<ApiProject>(`/admin/projects/${draft.id}`));
    return adminRequest(`/admin/projects/${draft.id}`, {
      method: "PATCH",
      body: projectPayload(draft, existing),
    });
  }
  return adminRequest("/admin/projects", { method: "POST", body: projectPayload(draft) });
}

export async function deleteProject(id: string) {
  return adminRequest(`/admin/projects/${id}`, { method: "DELETE" });
}

export async function reorderProjects(a: ProjectDraft, b: ProjectDraft) {
  const items = [
    { id: String(a.id), sortOrder: Number(b.sort_order) },
    { id: String(b.id), sortOrder: Number(a.sort_order) },
  ];
  return adminRequest("/admin/projects/reorder", { method: "PATCH", body: { items } });
}

/* ---------- Blog ---------- */

type ApiBlog = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  category: string;
  tags: string[];
  featuredImageUrl: string | null;
  featuredImageAlt: string | null;
  readingTimeMinutes: number;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
  author: { id: string; name: string } | null;
};

export type BlogDraft = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  author_name: string;
  cover_url: string;
  cover_alt: string;
  content: string;
  status: string;
  published_at: string | null;
  reading_minutes: number;
};

const toBlogDraft = (b: ApiBlog): BlogDraft => ({
  id: b.id,
  title: b.title,
  slug: b.slug,
  excerpt: b.excerpt,
  category: b.category,
  tags: b.tags,
  author_name: b.author?.name ?? "Systivora Systems",
  cover_url: b.featuredImageUrl ?? "",
  cover_alt: b.featuredImageAlt ?? "",
  content: b.content ?? "",
  status: b.status.toLowerCase(),
  published_at: b.publishedAt,
  reading_minutes: b.readingTimeMinutes,
});

export async function listBlogDrafts() {
  const rows = await adminList<ApiBlog>("/admin/blogs", { sort: "newest" });
  return rows.map(toBlogDraft);
}

export async function getBlogDraft(id: string) {
  return toBlogDraft(await adminRequest<ApiBlog>(`/admin/blogs/${id}`));
}

export async function saveBlog(draft: BlogDraft) {
  const body = {
    title: draft.title.trim(),
    slug: draft.slug.trim(),
    excerpt: draft.excerpt.trim(),
    content: draft.content,
    category: draft.category.trim(),
    tags: draft.tags.map((t) => t.trim()).filter(Boolean),
    featuredImageUrl: blank(draft.cover_url),
    featuredImageAlt: blank(draft.cover_alt),
    status: draft.status === "published" ? "PUBLISHED" : "DRAFT",
  };
  if (draft.id) return adminRequest(`/admin/blogs/${draft.id}`, { method: "PATCH", body });
  return adminRequest("/admin/blogs", { method: "POST", body });
}

export async function setBlogStatus(id: string, published: boolean) {
  return adminRequest(`/admin/blogs/${id}/${published ? "publish" : "unpublish"}`, {
    method: "PATCH",
  });
}

export async function deleteBlog(id: string) {
  return adminRequest(`/admin/blogs/${id}`, { method: "DELETE" });
}

/* ---------- Testimonials ---------- */

type ApiTestimonial = {
  id: string;
  clientName: string;
  companyName: string | null;
  role: string | null;
  clientImageUrl: string | null;
  message: string;
  rating: number;
  isApproved: boolean;
  sortOrder: number;
};

export type TestimonialDraft = {
  id?: string;
  client_name: string;
  company: string;
  role: string;
  photo_url: string;
  message: string;
  rating: number;
  status: string;
  sort_order: number;
};

const toTestimonialDraft = (t: ApiTestimonial): TestimonialDraft => ({
  id: t.id,
  client_name: t.clientName,
  company: t.companyName ?? "",
  role: t.role ?? "",
  photo_url: t.clientImageUrl ?? "",
  message: t.message,
  rating: t.rating,
  status: t.isApproved ? "approved" : "pending",
  sort_order: t.sortOrder,
});

export async function listTestimonialDrafts() {
  const rows = await adminList<ApiTestimonial>("/admin/testimonials");
  return rows.map(toTestimonialDraft);
}

export async function saveTestimonial(draft: TestimonialDraft) {
  const body = {
    clientName: draft.client_name.trim(),
    companyName: blank(draft.company),
    role: blank(draft.role),
    clientImageUrl: blank(draft.photo_url),
    message: draft.message.trim(),
    rating: Number(draft.rating),
    isApproved: draft.status === "approved",
    sortOrder: Number(draft.sort_order) || 0,
  };
  if (draft.id) {
    return adminRequest(`/admin/testimonials/${draft.id}`, { method: "PATCH", body });
  }
  return adminRequest("/admin/testimonials", { method: "POST", body });
}

export async function approveTestimonial(id: string, approved: boolean) {
  return adminRequest(`/admin/testimonials/${id}/approve`, {
    method: "PATCH",
    body: { isApproved: approved },
  });
}

export async function deleteTestimonial(id: string) {
  return adminRequest(`/admin/testimonials/${id}`, { method: "DELETE" });
}

/* ---------- Services ---------- */

type ApiService = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  intro: string | null;
  icon: string | null;
  imageUrl: string | null;
  features: string[];
  isActive: boolean;
  sortOrder: number;
  tone: string;
  serviceGroup: string;
  forWho: string[];
  deliverables: string[];
  included: string[];
  notIncluded: string[];
  tools: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  showOnHome: boolean;
};

export type ServiceRow = {
  id: string;
  title: string;
  slug: string;
  short: string;
  intro: string;
  description: string;
  icon: string;
  image_url: string;
  tone: string;
  service_group: "development" | "design" | "growth";
  for_who: string[];
  deliverables: string[];
  included: string[];
  not_included: string[];
  tools: string[];
  features: string[];
  seo_title: string | null;
  seo_description: string | null;
  published: boolean;
  show_on_home: boolean;
  sort_order: number;
};

const toServiceRow = (s: ApiService): ServiceRow => ({
  id: s.id,
  title: s.title,
  slug: s.slug,
  short: s.shortDescription,
  intro: s.intro ?? s.description,
  description: s.description,
  icon: s.icon ?? "code",
  image_url: s.imageUrl ?? "",
  tone: s.tone,
  service_group: s.serviceGroup.toLowerCase() as ServiceRow["service_group"],
  for_who: s.forWho,
  deliverables: s.deliverables,
  included: s.included,
  not_included: s.notIncluded,
  tools: s.tools,
  features: s.features,
  seo_title: s.seoTitle ?? "",
  seo_description: s.seoDescription ?? "",
  published: s.isActive,
  show_on_home: s.showOnHome,
  sort_order: s.sortOrder,
});

export async function listServiceRows() {
  const rows = await adminList<ApiService>("/admin/services");
  return rows.map(toServiceRow);
}

export async function saveService(row: ServiceRow) {
  const body = {
    title: row.title.trim(),
    slug: row.slug.trim(),
    shortDescription: row.short.trim(),
    description: row.description.trim() || row.intro.trim(),
    intro: blank(row.intro),
    icon: blank(row.icon),
    imageUrl: blank(row.image_url),
    features: row.features,
    isActive: row.published,
    sortOrder: Number(row.sort_order) || 0,
    tone: row.tone,
    serviceGroup: row.service_group.toUpperCase(),
    forWho: row.for_who,
    deliverables: row.deliverables,
    included: row.included,
    notIncluded: row.not_included,
    tools: row.tools,
    seoTitle: blank(row.seo_title),
    seoDescription: blank(row.seo_description),
    showOnHome: row.show_on_home,
  };
  if (row.id) return adminRequest(`/admin/services/${row.id}`, { method: "PATCH", body });
  return adminRequest("/admin/services", { method: "POST", body });
}

export async function setServiceFlags(
  id: string,
  patch: { published?: boolean; show_on_home?: boolean },
) {
  const body: Record<string, unknown> = {};
  if (patch.published !== undefined) body["isActive"] = patch.published;
  if (patch.show_on_home !== undefined) body["showOnHome"] = patch.show_on_home;
  return adminRequest(`/admin/services/${id}`, { method: "PATCH", body });
}

export async function reorderServiceRows(rows: ServiceRow[]) {
  const items = rows.map((row, i) => ({ id: row.id, sortOrder: i + 1 }));
  return adminRequest("/admin/services/reorder", { method: "PATCH", body: { items } });
}

export async function deleteService(id: string) {
  return adminRequest(`/admin/services/${id}`, { method: "DELETE" });
}

/* ---------- Settings ---------- */

type ApiSettings = {
  companyName: string;
  tagline: string | null;
  contactEmail: string | null;
  phone: string | null;
  whatsapp: string | null;
  reach: string | null;
  reachNote: string | null;
  businessHours: string | null;
  homeIntro: string | null;
  socialLinks: Record<string, string> | null;
  stats: Record<string, string> | null;
  metaTitle: string | null;
  metaDescription: string | null;
  homeImageUrl: string | null;
  aboutImageUrl: string | null;
};

export type SettingsValues = {
  contact: Record<string, string>;
  social: Record<string, string>;
  home: Record<string, string>;
  seo: Record<string, string>;
  images: Record<string, string>;
  stats: Record<string, string>;
};

export async function getSettingsValues(): Promise<SettingsValues> {
  const s = await adminRequest<ApiSettings>("/admin/settings");
  const social = s.socialLinks ?? {};
  return {
    contact: {
      phone: s.phone ?? "",
      whatsapp: s.whatsapp ?? "",
      email: s.contactEmail ?? "",
      businessHours: s.businessHours ?? "",
      reach: s.reach ?? "",
      reachNote: s.reachNote ?? "",
    },
    social: Object.fromEntries(
      ["linkedin", "github", "instagram", "facebook"].map((k) => [k, social[k] ?? ""]),
    ),
    home: { tagline: s.tagline ?? "", intro: s.homeIntro ?? "" },
    images: { home: s.homeImageUrl ?? "", about: s.aboutImageUrl ?? "" },
    seo: { title: s.metaTitle ?? "", description: s.metaDescription ?? "" },
    stats: Object.fromEntries(
      ["projects", "clients", "years", "technologies", "support", "replyTime"].map((k) => [
        k,
        String(s.stats?.[k] ?? ""),
      ]),
    ),
  };
}

export async function saveSettingsKey(
  key: "contact" | "social" | "home" | "seo",
  value: Record<string, unknown>,
) {
  const text = (k: string) => {
    const raw = String(value[k] ?? "").trim();
    return raw === "" ? null : raw;
  };
  const body: Record<string, unknown> =
    key === "contact"
      ? {
          phone: text("phone"),
          whatsapp: text("whatsapp"),
          contactEmail: text("email"),
          businessHours: text("businessHours"),
          reach: text("reach"),
          reachNote: text("reachNote"),
        }
      : key === "social"
        ? {
            socialLinks: Object.fromEntries(
              Object.entries(value).map(([k, v]) => [k, String(v ?? "").trim() || null]),
            ),
          }
        : key === "home"
          ? { tagline: text("tagline"), homeIntro: text("intro") }
          : { metaTitle: text("title"), metaDescription: text("description") };
  return adminRequest("/admin/settings", { method: "PUT", body });
}

export async function saveCompanyStats(stats: Record<string, string>) {
  return adminRequest("/admin/settings", { method: "PUT", body: { stats } });
}

/** Home and About page pictures; an empty value removes the picture so the built-in one shows again. */
export async function saveSettingsImages(images: Record<string, string>) {
  return adminRequest("/admin/settings", {
    method: "PUT",
    body: {
      homeImageUrl: (images.home ?? "").trim() || null,
      aboutImageUrl: (images.about ?? "").trim() || null,
    },
  });
}

/* ---------- Contacts (enquiries) ---------- */

type ApiContact = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message?: string;
  status: string;
  adminNotes?: string | null;
  service?: { id: string; title: string } | null;
  createdAt: string;
};

export type EnquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  admin_notes: string;
  service_title: string;
  created_at: string;
};

export const CONTACT_STATUSES = ["NEW", "IN_PROGRESS", "RESOLVED", "SPAM", "ARCHIVED"] as const;

const toEnquiryRow = (c: ApiContact): EnquiryRow => ({
  id: c.id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  subject: c.subject,
  message: c.message ?? "",
  status: c.status,
  admin_notes: c.adminNotes ?? "",
  service_title: c.service?.title ?? "",
  created_at: c.createdAt,
});

export async function listEnquiries(options: {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const query = toCsv("/admin/contacts", {
    limit: options.pageSize ?? 25,
    page: (options.page ?? 0) + 1,
    status: options.status && options.status !== "all" ? options.status : undefined,
    search: options.search?.trim() || undefined,
    sort: "newest",
  });
  const result = await adminRequestPage<ApiContact[]>(query);
  return {
    rows: result.data.map(toEnquiryRow),
    count: result.pagination?.total ?? result.data.length,
  };
}

export async function listAllEnquiries(options: { search?: string; status?: string }) {
  const rows = await adminList<ApiContact>("/admin/contacts", {
    status: options.status && options.status !== "all" ? options.status : undefined,
    search: options.search?.trim() || undefined,
    sort: "newest",
  });
  return rows.map(toEnquiryRow);
}

export async function getEnquiry(id: string) {
  return toEnquiryRow(await adminRequest<ApiContact>(`/admin/contacts/${id}`));
}

export async function updateEnquiry(id: string, status: string, notes: string) {
  return adminRequest(`/admin/contacts/${id}`, {
    method: "PATCH",
    body: { status, adminNotes: notes.trim() ? notes : null },
  });
}

export async function deleteEnquiry(id: string) {
  return adminRequest(`/admin/contacts/${id}`, { method: "DELETE" });
}

export async function countContacts(params: { status?: string } = {}) {
  const result = await adminRequestPage<ApiContact[]>(
    toCsv("/admin/contacts", { limit: 1, ...params }),
  );
  return result.pagination?.total ?? result.data.length;
}

/* ---------- Newsletter ---------- */

type ApiSubscriber = {
  id: string;
  email: string;
  source: string;
  consentAt: string;
  unsubscribedAt: string | null;
  createdAt: string;
};

export type SubscriberRow = {
  id: string;
  email: string;
  source: string;
  consented_at: string;
  unsubscribed_at: string | null;
  created_at: string;
};

const toSubscriberRow = (s: ApiSubscriber): SubscriberRow => ({
  id: s.id,
  email: s.email,
  source: s.source,
  consented_at: s.consentAt,
  unsubscribed_at: s.unsubscribedAt,
  created_at: s.createdAt,
});

export async function listSubscribers(options: {
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const query = toCsv("/admin/newsletter", {
    limit: options.pageSize ?? 25,
    page: (options.page ?? 0) + 1,
    search: options.search?.trim() || undefined,
    sort: "newest",
  });
  const result = await adminRequestPage<ApiSubscriber[]>(query);
  return {
    rows: result.data.map(toSubscriberRow),
    count: result.pagination?.total ?? result.data.length,
  };
}

export async function deleteSubscriber(id: string) {
  return adminRequest(`/admin/newsletter/${id}`, { method: "DELETE" });
}

/* ---------- Conversion events ---------- */

type ApiEvent = {
  id: string;
  event: string;
  page: string;
  detail: string | null;
  createdAt: string;
};

export type ConversionRow = {
  id: string;
  event: ConversionEvent;
  page: string;
  detail: string;
  created_at: string;
};

const EVENT_NAMES: Record<string, ConversionEvent> = {
  QUOTE_CLICK: "quote_click",
  QUOTE_SUBMIT: "quote_submit",
  WHATSAPP_CLICK: "whatsapp_click",
  EMAIL_CLICK: "email_click",
  DEMO_CLICK: "demo_click",
  DEMO_REQUEST: "demo_request",
};

const toConversionRow = (e: ApiEvent): ConversionRow => ({
  id: e.id,
  event: EVENT_NAMES[e.event] ?? "quote_click",
  page: e.page,
  detail: e.detail ?? "",
  created_at: e.createdAt,
});

export async function listConversionEvents(options: {
  event?: string;
  page?: number;
  pageSize?: number;
}) {
  const query = toCsv("/admin/analytics", {
    limit: options.pageSize ?? 25,
    page: (options.page ?? 0) + 1,
    event: options.event && options.event !== "all" ? options.event : undefined,
    sort: "newest",
  });
  const result = await adminRequestPage<ApiEvent[]>(query);
  return {
    rows: result.data.map(toConversionRow),
    count: result.pagination?.total ?? result.data.length,
  };
}

export async function conversionStats() {
  const result = await adminRequest<{ counts: Record<string, number>; total: number }>(
    "/admin/analytics/stats",
  );
  const counts = normalizeConversionCounts(result.counts);
  return { counts, total: result.total };
}

export function normalizeConversionCounts(raw: Record<string, number>) {
  const counts: Record<ConversionEvent, number> = {
    quote_click: raw["QUOTE_CLICK"] ?? raw["quote_click"] ?? 0,
    quote_submit: raw["QUOTE_SUBMIT"] ?? raw["quote_submit"] ?? 0,
    whatsapp_click: raw["WHATSAPP_CLICK"] ?? raw["whatsapp_click"] ?? 0,
    email_click: raw["EMAIL_CLICK"] ?? raw["email_click"] ?? 0,
    demo_click: raw["DEMO_CLICK"] ?? raw["demo_click"] ?? 0,
    demo_request: raw["DEMO_REQUEST"] ?? raw["demo_request"] ?? 0,
  };
  return counts;
}

/* ---------- Dashboard ---------- */

export async function overviewData() {
  const count = async (path: string, params: Record<string, string> = {}) => {
    const result = await adminRequestPage<unknown[]>(toCsv(path, { limit: 1, ...params }));
    return result.pagination?.total ?? result.data.length;
  };
  const [
    newEnquiries,
    totalEnquiries,
    publishedProjects,
    posts,
    drafts,
    pending,
    approved,
    recent,
  ] = await Promise.all([
    count("/admin/contacts", { status: "NEW" }),
    count("/admin/contacts"),
    count("/admin/projects", { status: "PUBLISHED" }),
    count("/admin/blogs", { status: "PUBLISHED" }),
    count("/admin/blogs", { status: "DRAFT" }),
    count("/admin/testimonials", { approved: "false" }),
    count("/admin/testimonials", { approved: "true" }),
    adminRequest<ApiContact[]>("/admin/contacts?limit=5&sort=newest"),
  ]);
  return {
    counts: [newEnquiries, totalEnquiries, publishedProjects, posts, drafts, pending, approved],
    recent: recent.map(toEnquiryRow),
  };
}

export { ApiError };
