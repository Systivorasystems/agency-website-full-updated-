import { PageHero } from "@/components/site/blocks";
import { pageHead, detailUrl, SITE_ORIGIN, jsonLd, breadcrumbs } from "@/lib/seo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleSlash,
  ClipboardList,
  Package,
  Users,
  Wrench,
} from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { AmbientGlow, ctaBtn, Eyebrow, panel } from "@/components/site/primitives";
import { CtaBanner, ProcessSteps, WhatsAppLink } from "@/components/site/blocks";
import { ProjectCard, ServiceCard } from "@/components/site/cards";
import { Reveal, ToneIcon, toneStyle } from "@/components/site/motion";
import { defaultServiceRecords, quoteSteps, toService } from "@/lib/site-data";
import { projectsQuery, servicesQuery } from "@/lib/content";
import { useServices } from "@/hooks/use-site";
import { cn } from "@/lib/utils";

// File name uses "services_" so this page is a sibling of /services instead of being nested inside it.
export const Route = createFileRoute("/services_/$slug")({
  loader: async ({ params, context }) => {
    // Saved services from admin → Services; the built-in list is used only if they cannot load.
    const rows =
      (await context.queryClient.ensureQueryData(servicesQuery)) ?? defaultServiceRecords;
    const record = rows.find((s) => s.slug === params.slug);
    if (!record) throw notFound();
    return { record };
  },
  head: ({ loaderData }) => {
    const s = loaderData ? toService(loaderData.record) : null;
    if (!s)
      return {
        meta: [
          { title: "Service not found — Systivora Systems" },
          { name: "robots", content: "noindex" },
        ],
      };
    const title = s.seoTitle || `${s.title} Services — Systivora Systems`;
    const description = s.seoDescription || `${s.short} ${s.intro}`.slice(0, 160);
    return {
      ...pageHead(`/services/${encodeURIComponent(s.slug)}`, title, description),
      scripts: [
        {
          type: "application/ld+json",
          children: jsonLd([
            {
              "@context": "https://schema.org",
              "@type": "Service",
              name: s.title,
              description: s.intro,
              url: detailUrl("services", s.slug),
              provider: {
                "@type": "Organization",
                "@id": `${SITE_ORIGIN}/#organization`,
                name: "Systivora Systems",
                url: SITE_ORIGIN,
              },
              areaServed: "Worldwide",
            },
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Services", path: "/services" },
              { name: s.title, path: `/services/${encodeURIComponent(s.slug)}` },
            ]),
          ]),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-3xl font-bold">Service not found</h1>
      <p className="mt-2 text-muted-foreground">This service page doesn't exist.</p>
      <Link to="/services" className="mt-6 inline-flex items-center gap-2 font-semibold text-cyan">
        <ArrowLeft className="size-4" /> All services
      </Link>
    </div>
  ),
  component: ServicePage,
});

function List({
  items,
  icon: Icon,
  tone,
}: {
  items: string[];
  icon: typeof CheckCircle2;
  tone: string;
}) {
  return (
    <ul className="mt-4 space-y-2.5 text-sm">
      {items.map((t) => (
        <li key={t} className="flex gap-2.5">
          <Icon className={cn("mt-0.5 size-4 shrink-0", tone)} /> <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function ServicePage() {
  const { record } = Route.useLoaderData();
  const services = useServices();
  const { data: projects = [] } = useQuery(projectsQuery);
  const s = services.find((x) => x.slug === record.slug) ?? toService(record);
  const related = services.filter((x) => x.group === s.group && x.slug !== s.slug).slice(0, 3);
  const serviceProjects = projects.filter((project) => project.serviceSlug === s.slug);

  return (
    <div className="relative">
      <AmbientGlow />
      <PageHero
        eyebrow="Service"
        eyebrowIcon={s.icon}
        crumb={s.title}
        title={s.title}
        text={s.intro}
        visual={
          <div className="relative z-10 rounded-[2rem] border border-primary/25 bg-white/[0.04] p-7 backdrop-blur">
            <div className="flex items-center gap-4">
              <ToneIcon icon={s.icon} tone={s.tone} size="lg" />
              <p className="text-lg font-bold">What to expect</p>
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              {["Written proposal with scope, price and dates", "Regular progress updates at every milestone", "30 days of free bug fixes after launch"].map((d) => (
                <li key={d} className="flex gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        }
      >
        <>
          <Button asChild variant="hero" size="xl">
            <Link to="/contact" search={{ service: s.slug }} data-track="quote">
              Request a Quote <ArrowRight />
            </Link>
          </Button>
          <WhatsAppLink />
        </>
      </PageHero>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-6 md:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal className={panel}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Users className="size-5 text-cyan" /> Who it's for
            </h2>
            <List items={s.forWho} icon={CheckCircle2} tone="text-cyan" />
          </Reveal>
          <Reveal delay={80} className={panel}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Package className="size-5 text-cyan" /> What you get
            </h2>
            <List items={s.deliverables} icon={CheckCircle2} tone="text-cyan" />
          </Reveal>
          <Reveal className={panel}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <CheckCircle2 className="size-5 text-success" /> Included
            </h2>
            <List items={s.included} icon={CheckCircle2} tone="text-success" />
          </Reveal>
          <Reveal delay={80} className={panel}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <CircleSlash className="size-5 text-muted-foreground" /> Not included
            </h2>
            <List items={s.notIncluded} icon={CircleSlash} tone="text-muted-foreground" />
            <p className="mt-4 text-xs text-muted-foreground">
              Anything not listed can be added — just mention it in your enquiry.
            </p>
          </Reveal>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <Reveal className={panel}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Wrench className="size-5 text-cyan" /> Tools we use
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We choose tools to fit your requirements and budget — these are the ones we use most
              for this service.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {s.tools.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium"
                >
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={80} className={panel}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <ClipboardList className="size-5 text-cyan" /> How a quote is prepared
            </h2>
            <ol className="mt-4 space-y-3 text-sm">
              {quoteSteps.map((q, i) => (
                <li key={q} className="flex gap-3">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-button text-xs font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{q}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <Reveal className={cn(panel, "card-pop")}>
          <Eyebrow>Our Process</Eyebrow>
          <ProcessSteps compact className="mt-6" />
        </Reveal>

        {serviceProjects.length > 0 && (
          <section aria-labelledby="service-projects">
            <h2 id="service-projects" className="text-2xl font-bold">
              {s.title} projects
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {serviceProjects.map((project) => (
                <li key={project.slug}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="service-faq" className="py-6">
          <h2 id="service-faq" className="text-2xl font-bold">
            {s.title} questions
          </h2>
          <Accordion type="single" collapsible className="mt-5">
            <AccordionItem value="deliverables">
              <AccordionTrigger>What does {s.title.toLowerCase()} include?</AccordionTrigger>
              <AccordionContent>
                {s.deliverables.join("; ")}. The included and excluded items above define the
                starting scope; the final proposal confirms your requirements.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="clients">
              <AccordionTrigger>Is this service suitable for my business?</AccordionTrigger>
              <AccordionContent>
                {s.forWho.join("; ")}. Share your goals through the enquiry form so we can discuss
                the fit.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="quote">
              <AccordionTrigger>How do I get a price and timeline?</AccordionTrigger>
              <AccordionContent>
                Send your requirements and existing materials. We review the scope and agree
                milestones and a written proposal before work starts.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="examples">
              <AccordionTrigger>Where can I see your work?</AccordionTrigger>
              <AccordionContent>
                <Link to="/portfolio" className="text-cyan underline">
                  Explore our portfolio
                </Link>{" "}
                for published project details and status. Not every project demonstrates every
                service; ask for a relevant example when enquiring.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        {related.length > 0 && (
          <section aria-labelledby="related-services" className="pt-4">
            <h2 id="related-services" className="text-2xl font-bold">
              Related services
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => (
                <li key={r.slug}>
                  <ServiceCard service={r} index={i} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <CtaBanner
        title={
          <>
            Ready to talk about <span className="text-gradient">{s.title}</span>?
          </>
        }
        text="Tell us what you need and we'll reply with questions or a written proposal."
        primary="Request a Quote"
      />
    </div>
  );
}
