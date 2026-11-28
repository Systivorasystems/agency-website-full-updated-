/** Server-side client for the Systivora backend (`systivora-backend`). */

const DEFAULT_API_URL = "http://localhost:5000/api/v1";

const configured =
  (typeof process !== "undefined" ? process.env["API_URL"] : undefined) ??
  import.meta.env["VITE_API_URL"] ??
  DEFAULT_API_URL;

export const API_BASE = configured.replace(/\/+$/, "");

export type ApiPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

type Envelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  meta?: { pagination?: ApiPagination };
};

async function request<T>(path: string): Promise<Envelope<T> | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    return (await res.json()) as Envelope<T>;
  } catch {
    // Backend asleep or unreachable: pages fall back to built-in content instead of failing.
    return null;
  }
}

export async function apiGet<T>(path: string): Promise<T | null> {
  const body = await request<T>(path);
  return body?.success && body.data !== undefined ? body.data : null;
}

/** A failed public write. `status` is 0 when the backend could not be reached. */
export class PublicApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "PublicApiError";
    this.status = status;
  }
}

export async function apiPost<T>(
  path: string,
  payload: unknown,
  options: { timeoutMs?: number } = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(options.timeoutMs ?? 15_000),
    });
  } catch {
    throw new PublicApiError(0, "We couldn't reach the server. Please try again.");
  }
  const body = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!res.ok || !body?.success) {
    throw new PublicApiError(res.status, body?.message ?? `Request failed (${res.status})`);
  }
  return body.data as T;
}

export type ChatMessage = { role: "user" | "assistant"; content: string };

export function sendChatMessages(messages: ChatMessage[]) {
  return apiPost<{ reply: string }>("/chat/completions", { messages }, { timeoutMs: 30_000 });
}

export type ApiAllResult<T> = { rows: T[]; complete: boolean };

/**
 * Walks every page so the site always gets the full published list (max 100 per request).
 * `complete` is false when a page could not be read, so the sitemap can return 503 instead of partial XML.
 */
export async function apiGetAllResult<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<ApiAllResult<T>> {
  const rows: T[] = [];
  for (let page = 1; page <= 20; page++) {
    const query = new URLSearchParams({ ...params, page: String(page), limit: "100" });
    const body = await request<T[]>(`${path}?${query.toString()}`);
    if (!body?.success || !Array.isArray(body.data)) return { rows, complete: false };
    rows.push(...body.data);
    if (!body.meta?.pagination?.hasNextPage) return { rows, complete: true };
  }
  return { rows, complete: false };
}

export async function apiGetAll<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<T[]> {
  return (await apiGetAllResult<T>(path, params)).rows;
}

/* ---------- Response shapes (public endpoints) ---------- */

export type ApiTechnology = { id: string; name: string; slug: string };

export type ApiProjectImage = {
  id: string;
  imageUrl: string;
  altText: string | null;
  width: number | null;
  height: number | null;
  sortOrder: number;
};

export type ApiProjectVideo = {
  id: string;
  title: string;
  description: string | null;
  source: "UPLOADED" | "EXTERNAL";
  videoUrl: string;
  thumbnailUrl: string | null;
  duration: number | null;
  width: number | null;
  height: number | null;
  sortOrder: number;
};

export type ApiProject = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  category: string;
  categoryLabel: string | null;
  isFeatured: boolean;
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
  completedAt: string | null;
  publishedAt: string | null;
  sortOrder: number;
  technologies: ApiTechnology[];
  // Detail endpoint only.
  fullDescription?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  images?: ApiProjectImage[];
  videos?: ApiProjectVideo[];
};

export type ApiBlog = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImageUrl: string | null;
  featuredImageAlt?: string | null;
  category: string;
  tags: string[];
  readingTimeMinutes: number;
  publishedAt: string | null;
  author?: { name: string } | null;
  // Detail endpoint only.
  content?: string;
  updatedAt?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
};

export type ApiService = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  intro: string | null;
  icon: string | null;
  imageUrl: string | null;
  features: string[];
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
  sortOrder: number;
};

export type ApiTestimonial = {
  id: string;
  clientName: string;
  companyName: string | null;
  role: string | null;
  clientImageUrl: string | null;
  message: string;
  rating: number;
  sortOrder: number;
};

export type ApiSettings = {
  companyName: string;
  tagline: string | null;
  logoUrl: string | null;
  contactEmail: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  reach: string | null;
  reachNote: string | null;
  businessHours: string | null;
  homeIntro: string | null;
  socialLinks: Record<string, string> | null;
  stats: Record<string, string> | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  ogImageUrl: string | null;
};
