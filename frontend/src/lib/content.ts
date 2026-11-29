import type { ComponentType } from "react";
import { queryOptions } from "@tanstack/react-query";
import {
  Armchair,
  Boxes,
  Bot,
  Cloud,
  Code2,
  CupSoda,
  Dumbbell,
  Flower2,
  Globe,
  GraduationCap,
  HeartPulse,
  Hotel,
  House,
  Landmark,
  Plane,
  ShoppingCart,
  Smile,
  UtensilsCrossed,
} from "lucide-react";
import type { Tone } from "@/components/site/motion";
import {
  getPost,
  getProject,
  getSiteSettings,
  getSiteStats,
  listPosts,
  listProjects,
  listServices,
  listTestimonials,
} from "@backend/content.functions";
import { mergeServiceRecords, type ServiceRecord } from "./site-data";

type Icon = ComponentType<{ className?: string }>;

/* ---------- Projects ---------- */
export const PROJECT_CATEGORIES = ["Web Apps", "E-Commerce", "Dashboards", "Websites"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
/** Category choices shown in the admin form for each service module. */
export const CATEGORIES_BY_SERVICE: Record<string, string[]> = {
  "web-development": ["Web Apps", "Dashboards", "Websites"],
  "e-commerce": ["Online Stores", "Marketplaces"],
  "software-development": ["Web Apps", "Dashboards", "Desktop Software"],
  "app-development": ["Mobile Apps", "Cross-Platform Apps"],
  "website-maintenance": ["Maintenance", "Performance Fixes"],
  "ui-ux-design": ["Mobile App Design", "Web Design", "Dashboards"],
  "graphic-design": ["Logos", "Branding", "Social Media", "Print"],
  "video-editing": ["Reels", "Promo Videos", "YouTube"],
  "wordpress-development": ["Business Sites", "Blogs"],
  "seo-optimization": ["SEO Audits", "Content & Ranking"],
};
/** Backend project type, used for the main portfolio filters. */
export type ProjectKind = "web_development" | "ecommerce" | "wordpress" | "ui_ux_design";
const KIND_BY_ENUM: Record<string, ProjectKind> = {
  WEB_DEVELOPMENT: "web_development",
  ECOMMERCE: "ecommerce",
  WORDPRESS: "wordpress",
  UI_UX_DESIGN: "ui_ux_design",
};
export type ProjectStatus = "completed" | "in_progress" | "concept" | "internal" | "coming_soon";
export type ProjectWorkType = "client" | "internal" | "concept" | "product";

export const projectStatusLabel: Record<ProjectStatus, string> = {
  completed: "Completed",
  in_progress: "In Progress",
  concept: "Concept",
  internal: "Internal",
  coming_soon: "Coming Soon",
};
export const workTypeLabel: Record<ProjectWorkType, string> = {
  client: "Client Work",
  internal: "Internal Project",
  concept: "Concept",
  product: "Our Product",
};

/** Icon names the admin panel can pick for a project badge. */
export const projectIcons: Record<string, Icon> = {
  globe: Globe,
  code: Code2,
  landmark: Landmark,
  "heart-pulse": HeartPulse,
  flower: Flower2,
  cloud: Cloud,
  "shopping-cart": ShoppingCart,
  bot: Bot,
  "cup-soda": CupSoda,
  boxes: Boxes,
  armchair: Armchair,
  hotel: Hotel,
  "graduation-cap": GraduationCap,
  house: House,
  utensils: UtensilsCrossed,
  plane: Plane,
  smile: Smile,
  dumbbell: Dumbbell,
};
export const TONES: Tone[] = [
  "violet",
  "blue",
  "sky",
  "cyan",
  "emerald",
  "amber",
  "orange",
  "rose",
  "magenta",
];
const asTone = (t: string): Tone => (TONES.includes(t as Tone) ? (t as Tone) : "violet");

/** Only real http(s) links are shown as buttons. */
export function safeUrl(u: string | null | undefined): string | undefined {
  if (!u) return undefined;
  try {
    const url = new URL(u);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export type ProjectRow = Awaited<ReturnType<typeof listProjects>>[number];
export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  kind: ProjectKind;
  tags: string[];
  image: string;
  imageAlt: string;
  icon: Icon;
  tone: Tone;
  link?: string;
  repo?: string;
  status: ProjectStatus;
  workType: ProjectWorkType | null;
  serviceSlug: string | null;
  videoUrl: string | null;
  summary: string | null;
  challenge: string | null;
  solution: string | null;
  features: string[];
  role: string | null;
  outcome: string | null;
  gallery: string[];
};

const CATEGORY_BY_ENUM: Record<string, ProjectCategory> = {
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

const STATUS_BY_STAGE: Record<string, ProjectStatus> = {
  COMPLETED: "completed",
  IN_PROGRESS: "in_progress",
  CONCEPT: "concept",
  INTERNAL: "internal",
  COMING_SOON: "coming_soon",
};

const WORK_TYPE_BY_ENUM: Record<string, ProjectWorkType> = {
  CLIENT: "client",
  INTERNAL: "internal",
  CONCEPT: "concept",
  PRODUCT: "product",
};

export function toProject(r: ProjectRow): Project {
  const link = safeUrl(r.liveUrl);
  const repo = safeUrl(r.githubUrl);
  const subtitle = r.subtitle || r.shortDescription;
  const gallery = r.gallery.length ? r.gallery : (r.images ?? []).map((i) => i.imageUrl);
  const label = r.categoryLabel;
  return {
    slug: r.slug,
    title: r.title,
    subtitle,
    category:
      label && (PROJECT_CATEGORIES as readonly string[]).includes(label)
        ? (label as ProjectCategory)
        : (CATEGORY_BY_ENUM[r.category] ?? "Websites"),
    kind: KIND_BY_ENUM[r.category] ?? "web_development",
    tags: r.tags.length ? r.tags : r.technologies.map((t) => t.name),
    image: r.thumbnailUrl ?? r.images?.[0]?.imageUrl ?? "",
    imageAlt: r.imageAlt || `${r.title} — ${subtitle} screenshot`,
    icon: projectIcons[r.icon] ?? Globe,
    tone: asTone(r.tone),
    ...(link ? { link } : {}),
    ...(repo ? { repo } : {}),
    status: STATUS_BY_STAGE[r.stage] ?? "completed",
    workType: r.workType ? (WORK_TYPE_BY_ENUM[r.workType] ?? null) : null,
    serviceSlug: r.serviceSlug,
    videoUrl: safeUrl(r.videoUrl) ?? null,
    summary: r.summary ?? r.shortDescription ?? null,
    challenge: r.challenge,
    solution: r.solution,
    features: r.features,
    role: r.role,
    outcome: r.outcome,
    gallery,
  };
}

/* ---------- Blog ---------- */
export type PostRow = Awaited<ReturnType<typeof listPosts>>[number];
export type BlogPost = {
  slug: string;
  title: string;
  category: string;
  date: string;
  publishedAt: string | null;
  updatedAt: string;
  excerpt: string;
  readTime: string;
  image: string | null;
  imageAlt: string;
  author: string;
  tags: string[];
};

export const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";

export function toPost(r: PostRow): BlogPost {
  return {
    slug: r.slug,
    title: r.title,
    category: r.category,
    date: formatDate(r.publishedAt),
    publishedAt: r.publishedAt,
    updatedAt: r.updatedAt ?? r.publishedAt ?? "",
    excerpt: r.excerpt,
    readTime: `${r.readingTimeMinutes} min read`,
    image: r.featuredImageUrl,
    imageAlt: r.featuredImageAlt ?? "",
    author: r.author?.name ?? "Systivora Systems",
    tags: r.tags,
  };
}

/** Plain-text article body split into paragraphs; never rendered as HTML. */
export const toParagraphs = (content: string) =>
  content
    .split(/\n{2,}/)
    .map((t) => t.trim())
    .filter(Boolean);

/** Estimated reading time at ~200 words per minute (minimum 1). */
export const readingMinutes = (content: string) =>
  Math.max(1, Math.round(content.trim().split(/\s+/).filter(Boolean).length / 200));

/* ---------- Testimonials ---------- */
export type Testimonial = {
  id: string;
  name: string;
  role: string;
  photo: string | null;
  text: string;
  rating: number;
};
type TestimonialRow = Awaited<ReturnType<typeof listTestimonials>>[number];
export const toTestimonial = (t: TestimonialRow): Testimonial => ({
  id: t.id,
  name: t.clientName,
  role: [t.role, t.companyName].filter(Boolean).join(", ") || "Client",
  photo: t.clientImageUrl,
  text: t.message,
  rating: t.rating,
});

/* ---------- Stats ---------- */
export type SiteStats = {
  projects: string;
  clients: string;
  years: string;
  technologies: string;
  support: string;
  replyTime: string;
};
/** Shown only while the saved values load; the admin Settings page is the source of truth. */
export const fallbackStats: SiteStats = {
  projects: "16+",
  clients: "5+",
  years: "3+",
  technologies: "20+",
  support: "Mon–Sat",
  replyTime: "24h",
};

/* ---------- Queries ---------- */
const minute = 60_000;
// Caches plain rows (sendable from server to browser); icons are attached in `select`.
export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: () => listProjects(),
  select: (rows: ProjectRow[]) => rows.map((r) => toProject(r)),
  staleTime: minute,
});
export const projectQuery = (slug: string) =>
  queryOptions({
    queryKey: ["project", slug],
    queryFn: async () => {
      const r = await getProject({ data: { slug } });
      return r ? toProject(r) : null;
    },
    staleTime: minute,
  });
export const postsQuery = queryOptions({
  queryKey: ["posts"],
  queryFn: async () => (await listPosts()).map(toPost),
  staleTime: minute,
});
export const postQuery = (slug: string) =>
  queryOptions({
    queryKey: ["post", slug],
    queryFn: async () => {
      const r = await getPost({ data: { slug } });
      return r ? { ...toPost(r), content: r.content ?? "" } : null;
    },
    staleTime: minute,
  });
export const testimonialsQuery = queryOptions({
  queryKey: ["testimonials"],
  queryFn: async () => (await listTestimonials()).map(toTestimonial),
  staleTime: 5 * minute,
});
export const statsQuery = queryOptions({
  queryKey: ["site-stats"],
  queryFn: async () => ({ ...fallbackStats, ...((await getSiteStats()) ?? {}) }) as SiteStats,
  staleTime: 5 * minute,
});

/** Raw rows only (no icon components) so they can be passed from the server to the browser. */
export const servicesQuery = queryOptions({
  queryKey: ["services"],
  queryFn: async (): Promise<ServiceRecord[] | null> => {
    try {
      const saved = await listServices();
      return saved ? mergeServiceRecords(saved) : null;
    } catch {
      return null;
    }
  },
  staleTime: 5 * minute,
});
export const siteSettingsQuery = queryOptions({
  queryKey: ["site-settings"],
  queryFn: async (): Promise<Record<string, unknown> | null> => {
    try {
      return await getSiteSettings();
    } catch {
      return null;
    }
  },
  staleTime: 5 * minute,
});
