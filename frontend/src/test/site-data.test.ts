import { describe, expect, it } from "vitest";
import {
  defaultServiceRecords,
  mergeServiceRecords,
  processSteps,
  services,
} from "@/lib/site-data";
import { safeUrl } from "@/lib/content";

describe("service catalogue", () => {
  it("includes Software Development", () =>
    expect(services.some((s) => s.slug === "software-development")).toBe(true));
  it("includes App Development as the tenth service", () => {
    expect(services).toHaveLength(10);
    expect(services.some((s) => s.slug === "app-development")).toBe(true);
  });
  it("keeps all built-in services when saved services are returned", () => {
    const records = mergeServiceRecords([
      { ...defaultServiceRecords[0]!, title: "Saved Web Development" },
      {
        ...defaultServiceRecords[0]!,
        slug: "custom-service",
        title: "Custom Service",
      },
    ]);
    expect(records).toHaveLength(11);
    expect(records[0]?.title).toBe("Saved Web Development");
    expect(records.some((service) => service.slug === "custom-service")).toBe(true);
  });
  it("gives every service its detail content", () => {
    for (const s of services) {
      expect(s.deliverables.length).toBeGreaterThan(0);
      expect(s.included.length).toBeGreaterThan(0);
    }
  });
});

describe("work process", () => {
  it("runs Discover → Plan → Design → Build → Test → Launch & Support", () =>
    expect(processSteps.map((s) => s.title)).toEqual([
      "Discover",
      "Plan",
      "Design",
      "Build",
      "Test",
      "Launch & Support",
    ]));
});

describe("project links", () => {
  it("hides a live-demo / GitHub button when the URL is missing", () =>
    expect(safeUrl(null)).toBeUndefined());
  it("hides it when the URL is not http(s)", () => {
    expect(safeUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeUrl("not a url")).toBeUndefined();
  });
  it("keeps a real https link", () =>
    expect(safeUrl("https://beautixs.vercel.app/")).toBe("https://beautixs.vercel.app/"));
});
