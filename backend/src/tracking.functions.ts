import { createServerFn } from "@tanstack/react-start";
import { clickEventSchema } from "./tracking-schema";

/** Public: counts a quote, WhatsApp, email or demo click. Stores no personal data (no IP, cookies or form text). */
export const trackClick = createServerFn({ method: "POST" })
  .validator((input: unknown) => clickEventSchema.parse(input))
  .handler(async ({ data }) => {
    const { recordConversion } = await import("./tracking.server");
    await recordConversion(data.event, data.page, data.detail);
    return { ok: true as const };
  });
