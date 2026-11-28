import { createServerFn } from "@tanstack/react-start";
import {
  apiGet,
  apiGetAll,
  type ApiBlog,
  type ApiProject,
  type ApiService,
  type ApiSettings,
  type ApiTestimonial,
} from "./api";
import type { ServiceGroup, ServiceRecord } from "./service-types";

const slugInput = (input: { slug: string }) => ({ slug: String(input.slug).slice(0, 200) });

/* ---------- Projects ---------- */

export const listProjects = createServerFn({ method: "GET" }).handler(async () =>
  apiGetAll<ApiProject>("/projects"),
);

export const getProject = createServerFn({ method: "GET" })
  .validator(slugInput)
  .handler(async ({ data }) => apiGet<ApiProject>(`/projects/${encodeURIComponent(data.slug)}`));

/* ---------- Blog ---------- */

export const listPosts = createServerFn({ method: "GET" }).handler(async () =>
  apiGetAll<ApiBlog>("/blogs"),
);

export const getPost = createServerFn({ method: "GET" })
  .validator(slugInput)
  .handler(async ({ data }) => apiGet<ApiBlog>(`/blogs/${encodeURIComponent(data.slug)}`));

/* ---------- Testimonials ---------- */

export const listTestimonials = createServerFn({ method: "GET" }).handler(
  async () => (await apiGet<ApiTestimonial[]>("/testimonials?limit=50")) ?? [],
);

/* ---------- Site settings ---------- */

export const getSiteStats = createServerFn({ method: "GET" }).handler(async () => {
  const settings = await apiGet<ApiSettings>("/settings");
  return settings?.stats ?? null;
});

const SERVICE_GROUPS: Record<string, ServiceGroup> = {
  DEVELOPMENT: "development",
  DESIGN: "design",
  GROWTH: "growth",
};

const toServiceRecord = (s: ApiService): ServiceRecord => ({
  slug: s.slug,
  title: s.title,
  short: s.shortDescription,
  icon: s.icon ?? "code",
  tone: s.tone,
  service_group: SERVICE_GROUPS[s.serviceGroup] ?? "development",
  intro: s.intro ?? s.description,
  for_who: s.forWho,
  deliverables: s.deliverables,
  included: s.included,
  not_included: s.notIncluded,
  tools: s.tools,
  seo_title: s.seoTitle,
  seo_description: s.seoDescription,
  show_on_home: s.showOnHome,
});

/** Active services in admin order (raw saved records). Returns null if they cannot load; the frontend merges them with its built-in list. */
export const listServices = createServerFn({ method: "GET" }).handler(async () => {
  const services = await apiGet<ApiService[]>("/services");
  return services ? services.map(toServiceRecord) : null;
});

type SettingsPayload = {
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    reach: string;
    reachNote: string;
    businessHours: string;
  };
  social: { linkedin: string; github: string; instagram: string; facebook: string };
  seo: { title: string; description: string };
  home: { tagline: string; intro: string };
};

/** Contact details, social links and Google text in the keys the site reads (contact / social / seo / home). */
export const getSiteSettings = createServerFn({ method: "GET" }).handler(
  async (): Promise<SettingsPayload | null> => {
    const s = await apiGet<ApiSettings>("/settings");
    if (!s) return null;
    const social = s.socialLinks ?? {};
    return {
      contact: {
        phone: s.phone ?? "",
        whatsapp: s.whatsapp ?? "",
        email: s.contactEmail ?? "",
        reach: s.reach ?? "",
        reachNote: s.reachNote ?? "",
        businessHours: s.businessHours ?? "",
      },
      social: {
        linkedin: social["linkedin"] ?? "",
        github: social["github"] ?? "",
        instagram: social["instagram"] ?? "",
        facebook: social["facebook"] ?? "",
      },
      seo: { title: s.metaTitle ?? "", description: s.metaDescription ?? "" },
      home: { tagline: s.tagline ?? "", intro: s.homeIntro ?? "" },
    };
  },
);
