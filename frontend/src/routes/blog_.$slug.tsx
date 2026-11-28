import { pageHead, detailUrl, breadcrumbs, jsonLd, SITE_ORIGIN } from "@/lib/seo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, ChevronRight, Clock, Mail, User } from "lucide-react";
import { AmbientGlow } from "@/components/site/primitives";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { CtaBanner } from "@/components/site/blocks";
import { BlogCard } from "@/components/site/cards";
import { postQuery, postsQuery, toParagraphs } from "@/lib/content";
import { absoluteUrl, getRequestOrigin } from "@backend/origin.functions";
import { img } from "@/lib/images";

// File name uses "blog_" so this page is a sibling of /blog instead of being nested inside it.
export const Route = createFileRoute("/blog_/$slug")({
  loader: async ({ context, params }) => {
    const [post, origin] = await Promise.all([
      context.queryClient.ensureQueryData(postQuery(params.slug)),
      getRequestOrigin(),
    ]);
    if (!post) throw notFound();
    return {
      origin,
      post: {
        title: post.title,
        excerpt: post.excerpt,
        image: post.image,
        publishedAt: post.publishedAt,
        updatedAt: post.updatedAt,
        author: post.author,
        category: post.category,
        slug: post.slug,
      },
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [
          { title: "Article unavailable — Systivora Systems" },
          { name: "robots", content: "noindex" },
        ],
      };
    const { post, origin } = loaderData;
    const title = `${post.title} | Systivora Systems Blog`;
    const image = absoluteUrl(origin, post.image);
    const url = detailUrl("blog", post.slug);
    return {
      ...pageHead(`/blog/${encodeURIComponent(post.slug)}`, title, post.excerpt, image),
      meta: [
        ...pageHead(
          `/blog/${encodeURIComponent(post.slug)}`,
          title,
          post.excerpt,
          image,
        ).meta.filter((m) => !("property" in m && m.property === "og:type")),
        { property: "og:type", content: "article" },
        ...(post.publishedAt
          ? [{ property: "article:published_time", content: post.publishedAt }]
          : []),
        ...(post.updatedAt ? [{ property: "article:modified_time", content: post.updatedAt }] : []),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: jsonLd(
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Blog", path: "/blog" },
              { name: post.title, path: `/blog/${encodeURIComponent(post.slug)}` },
            ]),
          ),
        },
        {
          type: "application/ld+json",
          children: jsonLd({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.excerpt,
            ...(image ? { image } : {}),
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            author: {
              "@type": /systivora/i.test(post.author) ? "Organization" : "Person",
              name: post.author,
            },
            publisher: {
              "@type": "Organization",
              "@id": `${SITE_ORIGIN}/#organization`,
              name: "Systivora Systems",
              url: SITE_ORIGIN,
            },
            mainEntityOfPage: url,
            articleSection: post.category,
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-3xl font-bold">Article not found</h1>
      <p className="mt-2 text-muted-foreground">
        This article does not exist or is no longer published.
      </p>
      <Link to="/blog" className="mt-6 inline-flex items-center gap-2 font-semibold text-cyan">
        <ArrowLeft className="size-4" /> Back to blog
      </Link>
    </div>
  ),
  component: BlogPostPage,
});

function BlogPostPage() {
  const { slug } = Route.useParams();
  const { data: post } = useSuspenseQuery(postQuery(slug));
  const { data: all = [] } = useQuery(postsQuery);
  if (!post) return null;
  const related = [
    ...all.filter((p) => p.slug !== slug && p.category === post.category),
    ...all.filter((p) => p.slug !== slug && p.category !== post.category),
  ].slice(0, 3);

  return (
    <div className="relative">
      <AmbientGlow />
      <article className="mx-auto max-w-3xl px-5 pb-10 pt-10 md:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm text-muted-foreground"
        >
          <Link to="/" className="hover:text-cyan">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          <Link to="/blog" className="hover:text-cyan">
            Blog
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate text-cyan" aria-current="page">
            {post.title}
          </span>
        </nav>
        <p className="mt-6 text-sm font-semibold text-cyan">{post.category}</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight md:text-4xl">{post.title}</h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
          {post.publishedAt && (
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4 text-cyan" />
              <time dateTime={post.publishedAt}>{post.date}</time>
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Clock className="size-4 text-cyan" />
            {post.readTime}
          </span>
          <span className="flex items-center gap-1.5">
            <User className="size-4 text-cyan" />
            {post.author}
          </span>
        </p>
        <img
          src={post.image ?? img.blogHero}
          alt={post.imageAlt || `${post.title} article cover`}
          className="mt-8 aspect-[16/8] w-full rounded-2xl object-cover"
          width={960}
          height={480}
        />
        <div className="mt-8 space-y-5 text-base leading-relaxed text-foreground/90">
          {/* Plain text only — never rendered as HTML. */}
          {toParagraphs(post.content).map((t, i) => (
            <p key={i} className="whitespace-pre-line">
              {t}
            </p>
          ))}
        </div>
        {post.tags.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
            {post.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium"
              >
                {t}
              </li>
            ))}
          </ul>
        )}
        <div className="glass mt-12 rounded-2xl p-6">
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-button">
            <Mail className="size-5" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Enjoyed this article?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Get new articles in your inbox. No spam — unsubscribe any time.
          </p>
          <NewsletterForm className="mt-5" />
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-posts" className="mx-auto max-w-7xl px-5 md:px-8">
          <h2 id="related-posts" className="text-2xl font-bold">
            Related articles
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <BlogCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <CtaBanner
        image={img.blogPlane}
        title={
          <>
            Let's Build Something <span className="text-gradient">Amazing</span> Together!
          </>
        }
        text="Have a project in mind? Let's turn your ideas into reality."
      />
    </div>
  );
}
