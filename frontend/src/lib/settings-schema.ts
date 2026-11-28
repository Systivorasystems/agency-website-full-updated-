import { z } from "zod";
import {
  defaultContact,
  defaultHome,
  defaultSeo,
  defaultSocial,
  type ContactSettings,
  type HomeSettings,
  type SeoSettings,
  type SocialSettings,
} from "@/lib/site-data";

/** Rules for the contact, social and Google settings edited in admin → Settings. The public site re-checks saved values with the same rules. */
const httpsUrl = z
  .string()
  .trim()
  .max(300, "Link is too long")
  .refine((v) => {
    if (v === "") return true;
    try {
      return new URL(v).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use a full link starting with https:// (or leave it empty to hide it)");

export const contactSettingsSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(6, "Enter a phone number")
    .max(30, "Phone number is too long")
    .regex(/^\+?[\d\s()-]+$/, "Use digits, spaces, + ( ) or -"),
  whatsapp: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .pipe(
      z
        .string()
        .min(8, "Enter the WhatsApp number with country code, e.g. 923001234567")
        .max(15, "WhatsApp number is too long"),
    ),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(255),
  reach: z.string().trim().min(2, "Required").max(80, "Keep this under 80 characters"),
  reachNote: z.string().trim().max(120, "Keep this under 120 characters"),
  businessHours: z.string().trim().min(2, "Required").max(80, "Keep this under 80 characters"),
});

export const socialSettingsSchema = z.object({
  linkedin: httpsUrl,
  github: httpsUrl,
  instagram: httpsUrl,
  facebook: httpsUrl,
});

export const seoSettingsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, "Use at least 10 characters")
    .max(70, "Google shows about 60 characters — keep it under 70"),
  description: z
    .string()
    .trim()
    .min(50, "Use at least 50 characters")
    .max(160, "Google shows about 155 characters — keep it under 160"),
});

export const homeSettingsSchema = z.object({
  tagline: z.string().trim().min(2, "Required").max(40, "Keep this under 40 characters"),
  intro: z
    .string()
    .trim()
    .min(30, "Use at least 30 characters")
    .max(240, "Keep this under 240 characters"),
});

/** Keys of the site_settings rows edited on the Settings page (besides "stats"). */
export const SETTINGS_KEYS = ["contact", "social", "seo", "home"] as const;

export type SiteSettings = {
  contact: ContactSettings;
  social: SocialSettings;
  seo: SeoSettings;
  home: HomeSettings;
};

/** Saved values replace the built-in ones only when they pass the rules above, so a bad save can never break the site. */
export function toSiteSettings(raw: Record<string, unknown> | null | undefined): SiteSettings {
  const pick = <T>(schema: z.ZodType<T>, value: unknown, fallback: T): T => {
    const parsed = schema.safeParse(value);
    return parsed.success ? parsed.data : fallback;
  };
  return {
    contact: pick(contactSettingsSchema, raw?.["contact"], defaultContact),
    social: pick(socialSettingsSchema, raw?.["social"], defaultSocial),
    seo: pick(seoSettingsSchema, raw?.["seo"], defaultSeo),
    home: pick(homeSettingsSchema, raw?.["home"], defaultHome),
  };
}
