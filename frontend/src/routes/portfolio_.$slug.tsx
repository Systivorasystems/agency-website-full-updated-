import { LaptopFrame } from "@/components/site/LaptopFrame";
import { pageHead, breadcrumbs, jsonLd } from "@/lib/seo";
import type { ReactNode } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Layers,
  Lightbulb,
  Target,
  Trophy,
  UserRound,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { AmbientGlow, ctaBtn, panel } from "@/components/site/primitives";
import { CtaBanner } from "@/components/site/blocks";
import { ProjectCard, ProjectStatusBadge } from "@/components/site/cards";
import { Reveal, ToneIcon, toneStyle } from "@/components/site/motion";
import { projectQuery, projectsQuery } from "@/lib/content";
import { absoluteUrl, getRequestOrigin } from "@backend/origin.functions";
import { cn } from "@/lib/utils";

// File name uses "portfolio_" so this page is a sibling of /portfolio instead of being nested inside it.
export const Route = createFileRoute("/portfolio_/$slug")({
  loader: async ({ context, params }) => {
    const [project, origin] = await Promise.all([
      context.queryClient.ensureQueryData(projectQuery(params.slug)),
      getRequestOrigin(),
    ]);
    if (!project) throw notFound();
    void context.queryClient.prefetchQuery(projectsQuery);
    return {
      origin,
      slug: params.slug,
      title: project.title,
      subtitle: project.subtitle,
      summary: project.summary,
      image: project.image,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [
          { title: "Project unavailable — Systivora Systems" },
          { name: "robots", content: "noindex" },
        ],
      };
    const title = `${loaderData.title} — ${loaderData.subtitle} | Systivora Systems`;
    const description =
      loaderData.summary?.slice(0, 160) ||
      `${loaderData.title}: ${loaderData.subtitle}. Project details, technology and links from the Systivora Systems portfolio.`;
    const image = absoluteUrl(loaderData.origin, loaderData.image);
    return {
      ...pageHead(`/portfolio/${encodeURIComponent(loaderData.slug)}`, title, description, image),
      scripts: [
        {
          type: "application/ld+json",
          children: jsonLd(
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Portfolio", path: "/portfolio" },
              { name: loaderData.title, path: `/portfolio/${encodeURIComponent(loaderData.slug)}` },
            ]),
          ),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-3xl font-bold">Project not found</h1>
      <p className="mt-2 text-muted-foreground">This project doesn't exist or isn't published.</p>
      <Link to="/portfolio" className="mt-6 inline-flex items-center gap-2 font-semibold text-cyan">
        <ArrowLeft className="size-4" /> All projects
      </Link>
    </div>
  ),
  component: ProjectPage,
});

function Block({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Target;
  children: ReactNode;
}) {
  return (
    <Reveal className={panel}>
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Icon className="size-5 text-cyan" /> {title}
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-foreground/90">{children}</div>
    </Reveal>
  );
}

const paragraphs = (t: string) =>
  t
    .split(/\n{2,}/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x, i) => (
      <p key={i} className="whitespace-pre-line">
        {x}
      </p>
    ));

function ProjectPage() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(projectQuery(slug));
  const { data: all } = useSuspenseQuery(projectsQuery);
  if (!p) return null;
  const related = all.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 3);
  const hasCaseStudy = !!(
    p.summary ||
    p.challenge ||
    p.solution ||
    p.features.length ||
    p.role ||
    p.outcome
  );

  return (
    <div className="relative">
      <AmbientGlow />
      <section className="theme-dark hero-band pattern-grid relative overflow-hidden pb-16 pt-8 text-foreground lg:pt-12">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground"
          >
            <Link to="/" className="hover:text-cyan">
              Home
            </Link>
            <ChevronRight className="size-3.5" />
            <Link to="/portfolio" className="hover:text-cyan">
              Portfolio
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-cyan" aria-current="page">
              {p.title}
            </span>
          </nav>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div style={toneStyle(p.tone)}>
              <div className="flex flex-wrap items-center gap-3">
                <ToneIcon icon={p.icon} tone={p.tone} size="sm" />
                <ProjectStatusBadge project={p} className="text-xs" />
                <span className="rounded-full border border-primary/40 px-2 py-0.5 text-xs font-semibold">
                  {p.category}
                </span>
              </div>
              <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">{p.title}</h1>
              <p className="mt-2 text-lg text-muted-foreground">{p.subtitle}</p>
              {p.summary && <p className="mt-4 text-base text-foreground/90">{p.summary}</p>}
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
                {p.tags.map((t) => (
                  <li
                    key={t}
                    className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium"
                  >
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                {p.link && (
                  <Button asChild variant="hero" size="lg" className={ctaBtn}>
                    <a href={p.link} target="_blank" rel="noopener noreferrer">
                      View Live Site <ExternalLink />
                    </a>
                  </Button>
                )}
                {p.repo && (
                  <Button asChild variant="glass" size="lg">
                    <a href={p.repo} target="_blank" rel="noopener noreferrer">
                      <SiGithub /> Source Code
                    </a>
                  </Button>
                )}
                <Button
                  asChild
                  variant={p.link ? "glass" : "hero"}
                  size="lg"
                  className={p.link ? "" : ctaBtn}
                >
                  <Link to="/contact">
                    Start a Similar Project <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
            {p.videoUrl ? (
              <Reveal className="px-4 pt-2">
                <video
                  src={p.videoUrl}
                  controls
                  preload="metadata"
                  playsInline
                  className="w-full rounded-2xl bg-black"
                />
              </Reveal>
            ) : p.image ? (
              <Reveal className="px-4 pt-2">
                <LaptopFrame src={p.image} alt={p.imageAlt} loading="eager" />
              </Reveal>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-14 md:px-8">
        {hasCaseStudy ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
            <div className="flex flex-col gap-6">
              {p.challenge && (
                <Block title="The challenge" icon={Target}>
                  {paragraphs(p.challenge)}
                </Block>
              )}
              {p.solution && (
                <Block title="Our solution" icon={Lightbulb}>
                  {paragraphs(p.solution)}
                </Block>
              )}
              {p.features.length > 0 && (
                <Block title="Key features" icon={Layers}>
                  <ul className="space-y-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-cyan" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </Block>
              )}
              {p.role && (
                <Block title="Our role" icon={UserRound}>
                  {paragraphs(p.role)}
                </Block>
              )}
              {p.outcome && (
                <Block title="Outcome" icon={Trophy}>
                  {paragraphs(p.outcome)}
                </Block>
              )}
            </div>
            <aside className="glass flex flex-col gap-4 rounded-[2rem] p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-bold">Project details</h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Category
                  </dt>
                  <dd className="font-semibold">{p.category}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                    Technology
                  </dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
              <Button asChild variant="hero" size="lg" className="w-full">
                <Link to="/contact">
                  Start a Similar Project <ArrowRight />
                </Link>
              </Button>
            </aside>
          </div>
        ) : (
          <Reveal className={cn(panel, "text-center")}>
            <p className="text-muted-foreground">
              A full case study for this project is on its way. Want to know more?{" "}
              <Link to="/contact" className="font-semibold text-cyan hover:underline">
                Ask us about it
              </Link>
              .
            </p>
          </Reveal>
        )}

        {p.gallery.length > 0 && (
          <section aria-labelledby="gallery-title">
            <h2 id="gallery-title" className="text-2xl font-bold">
              Screenshots
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {p.gallery.map((g, i) => (
                <li key={g} className="glass overflow-hidden rounded-2xl p-2">
                  <img
                    src={g}
                    alt={`${p.title} screenshot ${i + 1}`}
                    loading="lazy"
                    className="w-full rounded-xl object-cover"
                    width={800}
                    height={450}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="pt-4">
            <h2 id="related-title" className="text-2xl font-bold">
              More {p.category} projects
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <ProjectCard project={r} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <CtaBanner
        title={
          <>
            Have a <span className="text-gradient">Project</span> in Mind?
          </>
        }
        text="Tell us what you'd like to build and we'll reply with a plan."
        primary="Request a Quote"
      />
    </div>
  );
}
