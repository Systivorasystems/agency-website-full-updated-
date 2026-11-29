import { slugify } from "./http.js";

const technology = (name) => ({ id: slugify(name) || name, name, slug: slugify(name) });

/** Public + admin project shape. `detail` adds the long fields only the detail page needs. */
export function projectOut(p, { detail = false, admin = false } = {}) {
  const base = {
    id: p.id,
    title: p.title,
    slug: p.slug,
    shortDescription: p.shortDescription,
    category: p.category,
    categoryLabel: p.categoryLabel,
    isFeatured: p.isFeatured,
    subtitle: p.subtitle,
    summary: p.summary,
    challenge: p.challenge,
    solution: p.solution,
    features: p.features,
    role: p.role,
    outcome: p.outcome,
    gallery: p.gallery,
    tags: p.tags,
    icon: p.icon,
    tone: p.tone,
    stage: p.stage,
    workType: p.workType,
    imageAlt: p.imageAlt,
    thumbnailUrl: p.thumbnailUrl,
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
    serviceSlug: p.serviceSlug,
    videoUrl: p.videoUrl,
    completedAt: p.completedAt,
    publishedAt: p.publishedAt,
    sortOrder: p.sortOrder,
    technologies: p.technologies.map(technology),
  };
  if (detail || admin) {
    base.fullDescription = p.fullDescription;
    base.seoTitle = p.seoTitle;
    base.seoDescription = p.seoDescription;
  }
  if (detail) {
    base.images = [];
    base.videos = [];
  }
  if (admin) base.status = p.status;
  return base;
}

export function blogOut(b, { detail = false, admin = false } = {}) {
  const base = {
    id: b.id,
    title: b.title,
    slug: b.slug,
    excerpt: b.excerpt,
    featuredImageUrl: b.featuredImageUrl,
    featuredImageAlt: b.featuredImageAlt,
    category: b.category,
    tags: b.tags,
    readingTimeMinutes: b.readingTimeMinutes,
    publishedAt: b.publishedAt,
    author: b.author ? { id: b.author.id, name: b.author.name } : null,
  };
  if (detail || admin) {
    base.content = b.content;
    base.updatedAt = b.updatedAt;
    base.seoTitle = b.seoTitle;
    base.seoDescription = b.seoDescription;
  }
  if (admin) base.status = b.status;
  return base;
}

export function serviceOut(s, { admin = false } = {}) {
  const base = {
    id: s.id,
    title: s.title,
    slug: s.slug,
    shortDescription: s.shortDescription,
    description: s.description,
    intro: s.intro,
    icon: s.icon,
    imageUrl: s.imageUrl,
    features: s.features,
    tone: s.tone,
    serviceGroup: s.serviceGroup,
    forWho: s.forWho,
    deliverables: s.deliverables,
    included: s.included,
    notIncluded: s.notIncluded,
    tools: s.tools,
    seoTitle: s.seoTitle,
    seoDescription: s.seoDescription,
    showOnHome: s.showOnHome,
    sortOrder: s.sortOrder,
  };
  if (admin) base.isActive = s.isActive;
  return base;
}

export const testimonialOut = (t, { admin = false } = {}) => ({
  id: t.id,
  clientName: t.clientName,
  companyName: t.companyName,
  role: t.role,
  clientImageUrl: t.clientImageUrl,
  message: t.message,
  rating: t.rating,
  sortOrder: t.sortOrder,
  ...(admin ? { isApproved: t.isApproved } : {}),
});

export const settingsOut = (s) => ({
  companyName: s?.companyName ?? "Systivora Systems",
  tagline: s?.tagline ?? null,
  logoUrl: s?.logoUrl ?? null,
  contactEmail: s?.contactEmail ?? null,
  phone: s?.phone ?? null,
  whatsapp: s?.whatsapp ?? null,
  address: s?.address ?? null,
  reach: s?.reach ?? null,
  reachNote: s?.reachNote ?? null,
  businessHours: s?.businessHours ?? null,
  homeIntro: s?.homeIntro ?? null,
  socialLinks: s?.socialLinks ?? null,
  stats: s?.stats ?? null,
  metaTitle: s?.metaTitle ?? null,
  metaDescription: s?.metaDescription ?? null,
  metaKeywords: s?.metaKeywords ?? null,
  ogImageUrl: s?.ogImageUrl ?? null,
  homeImageUrl: s?.homeImageUrl ?? null,
  aboutImageUrl: s?.aboutImageUrl ?? null,
});

export const contactOut = (c, { detail = false } = {}) => ({
  id: c.id,
  name: c.name,
  email: c.email,
  phone: c.phone,
  subject: c.subject,
  status: c.status,
  service: c.service ? { id: c.service.id, title: c.service.title } : null,
  createdAt: c.createdAt,
  ...(detail ? { message: c.message, adminNotes: c.adminNotes } : {}),
});

export const subscriberOut = (s) => ({
  id: s.id,
  email: s.email,
  source: s.source,
  consentAt: s.consentAt,
  unsubscribedAt: s.unsubscribedAt,
  createdAt: s.createdAt,
});

export const eventOut = (e) => ({
  id: e.id,
  event: e.event,
  page: e.page,
  detail: e.detail,
  createdAt: e.createdAt,
});
