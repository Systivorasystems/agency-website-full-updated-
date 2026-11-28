import { describe, expect, it } from "vitest";
import {
  contactEnquirySchema,
  demoEnquirySchema,
  fieldErrors,
  MAX_ENQUIRIES_PER_HOUR,
} from "@backend/enquiry-schema";

const validContact = {
  kind: "contact" as const,
  name: "Ayesha Khan",
  email: "Ayesha@Example.com ",
  message: "We need a new website for our clinic with booking.",
  consent: true as const,
};

describe("contact enquiry rules", () => {
  it("accepts a complete enquiry and normalises the email", () => {
    const r = contactEnquirySchema.parse(validContact);
    expect(r.email).toBe("ayesha@example.com");
  });
  it("requires consent", () => {
    const r = contactEnquirySchema.safeParse({ ...validContact, consent: undefined });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error)["consent"]).toBeDefined();
  });
  it("rejects an invalid email with a field message", () => {
    const r = contactEnquirySchema.safeParse({ ...validContact, email: "not-an-email" });
    expect(r.success).toBe(false);
    if (!r.success)
      expect(fieldErrors(r.error)["email"]).toBe("Please enter a valid email address");
  });
  it("rejects a message shorter than 20 characters", () => {
    expect(contactEnquirySchema.safeParse({ ...validContact, message: "Hi there" }).success).toBe(
      false,
    );
  });
  it("rejects an oversized message (over 5000 characters)", () => {
    expect(
      contactEnquirySchema.safeParse({ ...validContact, message: "a".repeat(5001) }).success,
    ).toBe(false);
  });
  it("treats empty optional fields as not given", () => {
    const r = contactEnquirySchema.parse({ ...validContact, phone: "", budget: "", timeline: "" });
    expect(r.phone).toBeUndefined();
    expect(r.budget).toBeUndefined();
  });
  it("only accepts listed budget ranges", () => {
    expect(contactEnquirySchema.safeParse({ ...validContact, budget: "$1" }).success).toBe(false);
  });
});

describe("demo request rules", () => {
  const valid = {
    kind: "demo" as const,
    product: "ERP System" as const,
    name: "Bilal",
    email: "b@co.pk",
    organisation: "Acme Traders",
    message: "Inventory for 3 shops",
    consent: true as const,
  };
  it("accepts a complete request", () =>
    expect(demoEnquirySchema.safeParse(valid).success).toBe(true));
  it("requires an organisation", () =>
    expect(demoEnquirySchema.safeParse({ ...valid, organisation: "" }).success).toBe(false));
  it("only accepts ERP System or Solar System", () =>
    expect(demoEnquirySchema.safeParse({ ...valid, product: "CRM" }).success).toBe(false));
});

describe("spam limits", () => {
  it("allows at most 5 enquiries per email per hour", () => expect(MAX_ENQUIRIES_PER_HOUR).toBe(5));
});
