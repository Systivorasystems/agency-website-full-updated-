import { describe, expect, it } from "vitest";
import { findMediaUses } from "@/lib/media-usage";

const sources = {
  projects: [{ label: "Clinic app", urls: ["/media/projects/a.jpg"] }],
  posts: [{ label: "Launch post", urls: ["https://site.com/media/projects/a.jpg"] }],
  testimonials: [{ label: "Ali", urls: [null] }],
};

describe("media usage", () => {
  it("lists every page that uses an image", () => {
    expect(findMediaUses("projects/a.jpg", sources)).toEqual([
      { kind: "Project", label: "Clinic app" },
      { kind: "Blog post", label: "Launch post" },
    ]);
  });
  it("reports an unused image as free to delete", () => {
    expect(findMediaUses("projects/b.jpg", sources)).toEqual([]);
  });
});
