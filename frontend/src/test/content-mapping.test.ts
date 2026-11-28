import { describe, expect, it } from "vitest";
import { toPost, toProject, toTestimonial, type ProjectRow } from "@/lib/content";

const row: ProjectRow = {
  id: "p1",
  title: "Mitti Store",
  slug: "mitti-store",
  shortDescription: "Handmade decor store",
  category: "ECOMMERCE",
  categoryLabel: "E-Commerce",
  isFeatured: true,
  subtitle: "",
  summary: null,
  challenge: "No online presence.",
  solution: "Built a store.",
  features: ["Checkout"],
  role: "Full-stack",
  outcome: null,
  gallery: ["https://cdn.example.com/a.webp"],
  tags: [],
  icon: "shopping-cart",
  tone: "sky",
  stage: "IN_PROGRESS",
  workType: "CLIENT",
  imageAlt: null,
  thumbnailUrl: null,
  liveUrl: "https://mitti.example.com",
  githubUrl: null,
  serviceSlug: "e-commerce",
  videoUrl: null,
  completedAt: null,
  publishedAt: "2026-01-01T00:00:00.000Z",
  sortOrder: 1,
  technologies: [{ id: "t1", name: "Next.js", slug: "next-js" }],
};

describe("backend → site mapping", () => {
  it("maps a project, filling card fields from backend defaults", () => {
    const p = toProject(row);
    expect(p.subtitle).toBe("Handmade decor store");
    expect(p.category).toBe("E-Commerce");
    expect(p.kind).toBe("ecommerce");
    expect(p.tags).toEqual(["Next.js"]);
    expect(p.status).toBe("in_progress");
    expect(p.workType).toBe("client");
    expect(p.serviceSlug).toBe("e-commerce");
    expect(p.videoUrl).toBeNull();
    expect(p.summary).toBe("Handmade decor store");
    expect(p.challenge).toBe("No online presence.");
    expect(p.gallery).toEqual(["https://cdn.example.com/a.webp"]);
    expect(p.link).toBe("https://mitti.example.com/");
    expect(p.image).toBe("");
  });

  it("keeps the backend category for portfolio tabs even when the card label differs", () => {
    const p = toProject({ ...row, category: "WORDPRESS", categoryLabel: "Websites" });
    expect(p.category).toBe("Websites");
    expect(p.kind).toBe("wordpress");
  });

  it("only exposes safe HTTP video URLs on published project data", () => {
    expect(toProject({ ...row, videoUrl: "https://cdn.example.com/sample.mp4" }).videoUrl).toBe(
      "https://cdn.example.com/sample.mp4",
    );
    expect(toProject({ ...row, videoUrl: "javascript:alert(1)" }).videoUrl).toBeNull();
  });

  it("maps a blog post and falls back to the publish date for last-modified", () => {
    const post = toPost({
      id: "b1",
      title: "Hello",
      slug: "hello",
      excerpt: "A short excerpt.",
      featuredImageUrl: null,
      category: "Web",
      tags: ["seo"],
      readingTimeMinutes: 4,
      publishedAt: "2026-02-03T00:00:00.000Z",
      author: null,
    });
    expect(post.author).toBe("Systivora Systems");
    expect(post.readTime).toBe("4 min read");
    expect(post.updatedAt).toBe("2026-02-03T00:00:00.000Z");
    expect(post.image).toBeNull();
    expect(post.date).toBe("Feb 03, 2026");
  });

  it("maps a testimonial role and company", () => {
    const t = toTestimonial({
      id: "t1",
      clientName: "Ayesha",
      companyName: "Mitti",
      role: "Founder",
      clientImageUrl: null,
      message: "Great work.",
      rating: 5,
      sortOrder: 1,
    });
    expect(t.role).toBe("Founder, Mitti");
    expect(t.photo).toBeNull();
  });
});
