import { z } from "zod";
import { SERVICE_GROUPS, serviceIcons } from "@/lib/site-data";
import { TONES } from "@/lib/content";

const lines = (max: number, label: string) =>
  z
    .array(z.string())
    .transform((a) => a.map((s) => s.trim()).filter(Boolean))
    .pipe(
      z
        .array(z.string().max(200, `Each ${label} line must be under 200 characters`))
        .max(max, `Use at most ${max} ${label} lines`),
    );

/** Rules for a service edited in admin → Services. */
export const serviceFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Enter a service name")
    .max(80, "Keep the name under 80 characters"),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and single hyphens for the web address",
    ),
  short: z
    .string()
    .trim()
    .min(10, "Write a one-line summary (at least 10 characters)")
    .max(160, "Keep the summary under 160 characters"),
  intro: z
    .string()
    .trim()
    .min(20, "Write an introduction (at least 20 characters)")
    .max(600, "Keep the introduction under 600 characters"),
  icon: z.string().refine((v) => v in serviceIcons, "Choose an icon"),
  tone: z.enum(TONES as [string, ...string[]]),
  service_group: z.enum(SERVICE_GROUPS as ["development", "design", "growth"]),
  for_who: lines(8, "“who it's for”"),
  deliverables: lines(10, "deliverable"),
  included: lines(10, "included"),
  not_included: lines(10, "not included"),
  tools: lines(20, "tool"),
  seo_title: z
    .string()
    .trim()
    .max(70, "Google shows about 60 characters — keep it under 70")
    .transform((v) => v || null),
  seo_description: z
    .string()
    .trim()
    .max(160, "Google shows about 155 characters — keep it under 160")
    .transform((v) => v || null),
  published: z.boolean(),
  show_on_home: z.boolean(),
  sort_order: z.number().int().min(0).max(10000),
});
export type ServiceForm = z.input<typeof serviceFormSchema>;
