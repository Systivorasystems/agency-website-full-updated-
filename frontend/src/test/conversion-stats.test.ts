import { describe, expect, it } from "vitest";
import { normalizeConversionCounts } from "@/lib/admin-api";

describe("conversion stats", () => {
  it("maps backend event names to the admin dashboard keys", () => {
    expect(
      normalizeConversionCounts({
        QUOTE_CLICK: 3,
        QUOTE_SUBMIT: 2,
        WHATSAPP_CLICK: 1,
        EMAIL_CLICK: 4,
        DEMO_CLICK: 5,
        DEMO_REQUEST: 6,
      }),
    ).toEqual({
      quote_click: 3,
      quote_submit: 2,
      whatsapp_click: 1,
      email_click: 4,
      demo_click: 5,
      demo_request: 6,
    });
  });
});
