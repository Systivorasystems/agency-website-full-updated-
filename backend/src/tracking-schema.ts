import { z } from "zod";

/** Conversion events counted in admin → Overview. Clicks come from the browser; submits are recorded by the server after a form is saved. */
export const CLICK_EVENTS = ["quote_click", "whatsapp_click", "email_click", "demo_click"] as const;
export const SUBMIT_EVENTS = ["quote_submit", "demo_request"] as const;
export const CONVERSION_EVENTS = [...CLICK_EVENTS, ...SUBMIT_EVENTS] as const;
export type ConversionEvent = (typeof CONVERSION_EVENTS)[number];

export const conversionLabels: Record<ConversionEvent, string> = {
  quote_click: "Quote button clicks",
  quote_submit: "Quote forms sent",
  whatsapp_click: "WhatsApp clicks",
  email_click: "Email clicks",
  demo_click: "Demo button clicks",
  demo_request: "Demo requests sent",
};

/** Only the page path is kept (no query string, so nothing a visitor typed is stored). */
export const clickEventSchema = z.object({
  event: z.enum(CLICK_EVENTS),
  page: z
    .string()
    .max(500)
    .transform((p) => (p.split(/[?#]/)[0] || "/").slice(0, 200))
    .refine((p) => p.startsWith("/"), "Invalid page"),
  detail: z.string().trim().max(100).optional(),
});
export type ClickEvent = z.input<typeof clickEventSchema>;
