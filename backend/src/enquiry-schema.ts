import { z } from "zod";

/** Choices offered on the contact and demo forms. The server only accepts these values. */
export const BUDGETS = [
  "Under $500",
  "$500 – $2,000",
  "$2,000 – $5,000",
  "$5,000 – $10,000",
  "$10,000+",
  "Not sure yet",
] as const;
export const TIMELINES = [
  "As soon as possible",
  "Within 1 month",
  "1 – 3 months",
  "3+ months",
  "Flexible",
] as const;
export const CONTACT_PREFERENCES = ["Email", "Phone", "WhatsApp"] as const;
export const PRODUCTS = ["ERP System", "Solar System"] as const;

export const LIMITS = {
  name: 100,
  email: 255,
  phone: 30,
  subject: 150,
  organisation: 150,
  message: 5000,
  demoTime: 120,
} as const;

/** Empty strings from untouched inputs count as "not given". */
const blankToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);
const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional());

const name = z
  .string()
  .trim()
  .min(2, "Please enter your name")
  .max(LIMITS.name, `Name must be under ${LIMITS.name} characters`);
const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please enter a valid email address")
  .max(LIMITS.email, "Email is too long");
const phone = optional(
  z
    .string()
    .trim()
    .max(LIMITS.phone, "Phone number is too long")
    .regex(/^\+?[\d\s()-]{6,}$/, "Please enter a valid phone number"),
);
const consent = z.literal(true, { error: "Please agree so we can use your details to reply" });
/** Honeypot: hidden from people. Bots fill it in; the server then drops the submission silently. */
const website = z.string().max(500).optional();

export const contactEnquirySchema = z.object({
  kind: z.literal("contact"),
  name,
  email,
  phone,
  subject: optional(
    z.string().trim().max(LIMITS.subject, `Subject must be under ${LIMITS.subject} characters`),
  ),
  service: optional(z.string().trim().max(100)),
  budget: optional(z.enum(BUDGETS)),
  timeline: optional(z.enum(TIMELINES)),
  contactPreference: optional(z.enum(CONTACT_PREFERENCES)),
  message: z
    .string()
    .trim()
    .min(20, "Please tell us a little more about your project (at least 20 characters)")
    .max(LIMITS.message, `Message must be under ${LIMITS.message} characters`),
  consent,
  website,
});

export const demoEnquirySchema = z.object({
  kind: z.literal("demo"),
  product: z.enum(PRODUCTS, { error: "Please choose a product" }),
  name,
  email,
  phone,
  organisation: z
    .string()
    .trim()
    .min(2, "Please enter your organisation")
    .max(LIMITS.organisation, "Organisation name is too long"),
  message: z
    .string()
    .trim()
    .min(10, "Please describe what you need (at least 10 characters)")
    .max(LIMITS.message, `Requirements must be under ${LIMITS.message} characters`),
  preferredDemoTime: optional(z.string().trim().max(LIMITS.demoTime, "Please keep this short")),
  consent,
  website,
});

export const enquirySchema = z.discriminatedUnion("kind", [
  contactEnquirySchema,
  demoEnquirySchema,
]);
export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;

export const newsletterSchema = z.object({ email, website });

/** First error message per field, for showing under each input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

/** Most enquiries one email address may send per hour before being asked to wait. */
export const MAX_ENQUIRIES_PER_HOUR = 5;
