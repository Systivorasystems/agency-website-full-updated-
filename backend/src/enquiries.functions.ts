import { createServerFn } from "@tanstack/react-start";
import { apiGet, apiPost, PublicApiError, type ApiService } from "./api";
import { enquirySchema, newsletterSchema } from "./enquiry-schema";

const SAVE_FAILED =
  "We couldn't save your message right now. Please try again, or email or WhatsApp us instead.";
const TOO_MANY =
  "You've sent several messages in the last hour. We have them all and will reply soon.";
const SUBJECT_MAX = 150;
const MESSAGE_MAX = 5000;

/** Matches the service picked on the contact form so the admin inbox can link it. */
async function resolveService(name?: string): Promise<ApiService | null> {
  if (!name) return null;
  const services = await apiGet<ApiService[]>("/services");
  return services?.find((s) => s.title === name || s.slug === name) ?? null;
}

const clip = (value: string, max: number) => (value.length > max ? value.slice(0, max) : value);

/** Public: stores a contact or demo enquiry in the backend inbox. */
export const submitEnquiry = createServerFn({ method: "POST" })
  .validator((input: unknown) => enquirySchema.parse(input))
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const };

    const service = data.kind === "contact" ? await resolveService(data.service) : null;
    // The backend inbox stores one message, so the extra form answers travel with it.
    const details =
      data.kind === "contact"
        ? [
            data.service ? `Service: ${data.service}` : null,
            data.budget ? `Budget: ${data.budget}` : null,
            data.timeline ? `Timeline: ${data.timeline}` : null,
            data.contactPreference ? `Preferred contact: ${data.contactPreference}` : null,
          ].filter((v): v is string => Boolean(v))
        : [
            `Product: ${data.product}`,
            `Organisation: ${data.organisation}`,
            data.preferredDemoTime ? `Preferred demo time: ${data.preferredDemoTime}` : null,
          ].filter((v): v is string => Boolean(v));
    const footer = details.length ? `\n\n— Enquiry details —\n${details.join("\n")}` : "";
    const message = `${clip(data.message.trim(), MESSAGE_MAX - footer.length)}${footer}`;
    const subject =
      data.kind === "contact"
        ? clip(
            data.subject?.trim() ||
              (service ? `Website enquiry — ${service.title}` : "Website enquiry"),
            SUBJECT_MAX,
          )
        : `Demo request: ${data.product}`;

    const payload: Record<string, unknown> = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject,
      message,
      website: data.website,
    };
    if (service) payload["serviceId"] = service.id;

    try {
      await apiPost<null>("/contact", payload);
    } catch (error) {
      if (error instanceof PublicApiError && error.status === 429) throw new Error(TOO_MANY);
      console.error(
        "enquiry submit failed",
        error instanceof PublicApiError ? error.status : "unreachable",
      );
      throw new Error(SAVE_FAILED);
    }

    const { recordConversion } = await import("./tracking.server");
    await recordConversion(
      data.kind === "contact" ? "quote_submit" : "demo_request",
      data.kind === "contact" ? "/contact" : "/products",
      data.kind === "contact" ? (service?.title ?? data.service ?? null) : data.product,
    );
    return { ok: true as const };
  });

/** Public: adds an email to the newsletter list (re-subscribes if it had unsubscribed). */
export const subscribeNewsletter = createServerFn({ method: "POST" })
  .validator((input: unknown) => newsletterSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.website) return { ok: true as const };
    try {
      await apiPost<null>("/newsletter", { email: data.email, website: data.website });
    } catch (error) {
      console.error(
        "newsletter subscribe failed",
        error instanceof PublicApiError ? error.status : "unreachable",
      );
      throw new Error("We couldn't add you right now. Please try again in a moment.");
    }
    return { ok: true as const };
  });
