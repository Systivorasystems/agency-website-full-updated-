import { pageHead } from "@/lib/seo";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Mail, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/site/primitives";
import { CtaBanner, PageHero } from "@/components/site/blocks";
import { BlogCard } from "@/components/site/cards";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { popularTags } from "@/lib/site-data";
import { useBlogs } from "@/hooks/use-blogs";
import { postsQuery } from "@/lib/content";
import { img } from "@/lib/images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/blog")({
  head: () => ({
    ...pageHead(
      "/blog",
      "Web Development, Design & SEO Blog | Systivora Systems",
      "Read Systivora Systems articles on web development, UI/UX design, SEO and technology, with practical insights for growing businesses.",
    ),
    links: [
      ...pageHead(
        "/blog",
        "Web Development, Design & SEO Blog | Systivora Systems",
        "Read Systivora Systems articles on web development, UI/UX design, SEO and technology, with practical insights for growing businesses.",
      ).links,
      { rel: "preload", as: "image", href: img.blogHero, fetchPriority: "high" },
    ],
  }),
  loader: async ({ context }) => ({
    posts: await context.queryClient.ensureQueryData(postsQuery).catch(() => null),
  }),
  component: Blog,
});

function Blog() {
  const [cat, setCat] = useState("All Posts");
  const [q, setQ] = useState("");
  const {
    posts: blogPosts,
    categories: blogCategories,
    isLoading,
  } = useBlogs(Route.useLoaderData().posts);
  const needle = q.trim().toLowerCase();
  const shown = blogPosts.filter(
    (p) =>
      (cat === "All Posts" || p.category === cat) &&
      (!needle ||
        [p.title, p.excerpt, p.category, ...p.tags].some((t) => t.toLowerCase().includes(needle))),
  );

  return (
    <>
      <PageHero
        crumb="Blog"
        eyebrow="Our Blog"
        title={
          <>
            Latest Insights & <br />
            <span className="text-gradient">Tech Trends</span>
          </>
        }
        text="Stay updated with the latest trends, tips and insights in technology, design and business."
        variant="centered"
      >
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search articles"
            className="h-12 rounded-full border-border bg-background/50 pl-11"
          />
        </div>
      </PageHero>

      <Section className="pt-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {blogCategories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-all",
                cat === c
                  ? "bg-gradient-button text-primary-foreground shadow-button"
                  : "glass text-muted-foreground hover:text-foreground",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <div>
            <p className="sr-only" aria-live="polite">
              {shown.length} articles shown
            </p>
            {isLoading ? (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="glass h-80 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : shown.length === 0 ? (
              <div className="glass rounded-2xl p-10 text-center text-muted-foreground">
                <p>
                  {blogPosts.length === 0
                    ? "New articles are coming soon."
                    : "No articles match your search."}
                </p>
                {(q || cat !== "All Posts") && (
                  <button
                    type="button"
                    onClick={() => {
                      setQ("");
                      setCat("All Posts");
                    }}
                    className="mt-3 text-sm font-semibold text-cyan hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {shown.map((p) => (
                  <BlogCard key={p.slug} post={p} />
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="glass rounded-2xl p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-button">
                <Mail className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-semibold">Subscribe to Our Newsletter</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Get the latest articles and insights straight to your inbox.
              </p>
              <NewsletterForm stacked className="mt-5" />
            </div>
            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold">Popular Tags</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {popularTags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQ(t)}
                    className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium hover:bg-primary/25"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="glass rounded-2xl p-6">
              <h2 className="text-lg font-semibold">Recent Posts</h2>
              <ul className="mt-4 space-y-4">
                {blogPosts.slice(0, 3).map((p) => (
                  <li key={p.slug} className="flex gap-3">
                    <img
                      src={p.image ?? img.blogHero}
                      alt=""
                      className="size-14 shrink-0 rounded-lg object-cover"
                      width={56}
                      height={56}
                      loading="lazy"
                    />
                    <div>
                      <Link
                        to="/blog/$slug"
                        params={{ slug: p.slug }}
                        className="text-sm font-medium leading-snug hover:text-cyan"
                      >
                        {p.title}
                      </Link>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                        <CalendarDays className="size-3" />
                        {p.date}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>

      <CtaBanner
        image={img.blogPlane}
        title={
          <>
            Let's Build Something <span className="text-gradient">Amazing</span> Together!
          </>
        }
        text="Have a project in mind? Let's turn your ideas into reality."
      />
    </>
  );
}
