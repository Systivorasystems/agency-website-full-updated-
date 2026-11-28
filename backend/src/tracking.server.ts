import { apiPost } from "./api";
import type { ConversionEvent } from "./tracking-schema";

/** Stores one anonymous conversion event. Failures are logged and never shown to visitors. */
export async function recordConversion(
  event: ConversionEvent,
  page: string,
  detail?: string | null,
) {
  try {
    await apiPost("/tracking", { event, page, detail: detail || undefined });
  } catch (e) {
    console.error("conversion insert failed", e instanceof Error ? e.message : e);
  }
}
