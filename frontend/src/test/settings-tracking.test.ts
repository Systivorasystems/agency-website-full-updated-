import { describe, expect, it } from "vitest";
import { toSiteSettings } from "@/lib/settings-schema";
import { defaultContact } from "@/lib/site-data";
import { clickEventSchema } from "@backend/tracking-schema";

describe("site settings", () => {
  it("falls back to built-in contact details when a saved value is invalid", () => {
    expect(toSiteSettings({ contact: { email: "not-an-email" } }).contact).toEqual(defaultContact);
  });
  it("rejects social links that are not https", () => {
    const s = toSiteSettings({
      social: { linkedin: "http://x.com", github: "", instagram: "", facebook: "" },
    });
    expect(s.social.linkedin).not.toBe("http://x.com");
  });
});

describe("click tracking", () => {
  it("stores only the page path, never the query string", () => {
    expect(
      clickEventSchema.parse({ event: "quote_click", page: "/contact?email=a@b.com" }).page,
    ).toBe("/contact");
  });
  it("only accepts the four click types", () => {
    expect(clickEventSchema.safeParse({ event: "quote_submit", page: "/" }).success).toBe(false);
  });
});
