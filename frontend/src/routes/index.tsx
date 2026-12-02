import { HeroVideo } from "@/components/site/HeroVideo";
import { OfficeScene } from "@/components/site/OfficeScene";
import { pageHead, SITE_ORIGIN, jsonLd } from "@/lib/seo";
import type { ComponentType, ReactNode } from "react";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  CircleDollarSign,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Handshake,
  Headphones,
  Layers,
  MessageCircleQuestion,
  Phone,
  Rocket,
  Star,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUp, Reveal, toneStyle, type Tone } from "@/components/site/motion";
import { brand, buildSocialLinks, processSteps, toService } from "@/lib/site-data";
import { toSiteSettings } from "@/lib/settings-schema";
import { useServices, useSite } from "@/hooks/use-site";
import { useStats } from "@/hooks/use-stats";
import { useProjects } from "@/hooks/use-projects";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTestimonials } from "@/hooks/use-testimonials";
import { ClientAvatars, Kicker } from "@/components/site/primitives";
import { MasterTechStack } from "@/components/site/MasterTechStack";
import { ToneIcon } from "@/components/site/motion";
import { HomeVisual } from "@/components/site/visuals";
import { img } from "@/lib/images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: ({ matches }) => {
    // Home page Google title/description and business details come from admin → Settings (via the root loader).
    const root = matches[0]?.loaderData as
      | {
          services?: Parameters<typeof toService>[0][] | null;
          settings?: Record<string, unknown> | null;
        }
      | undefined;
    const { seo, contact, social } = toSiteSettings(root?.settings);
    const serviceNames = (root?.services ?? []).map((s) => s.title);
    return {
      ...pageHead("/", seo.title, seo.description),
      links: [
        ...pageHead("/", seo.title, seo.description).links,
        { rel: "preload", as: "image", href: img.servicesHero, fetchPriority: "high" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: jsonLd({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            "@id": `${SITE_ORIGIN}/#organization`,
            url: `${SITE_ORIGIN}/`,
            name: `${brand.name} ${brand.suffix}`,
            description: seo.description,
            email: contact.email,
            telephone: contact.phone.replace(/[^\d+]/g, ""),
            areaServed: "Worldwide", employee: [{ "@type": "Person", name: "Mubashir Ansari", jobTitle: "Project Manager" }], founder: [{ "@type": "Person", name: "Anosha Ansari", jobTitle: "Founder", sameAs: ["https://www.linkedin.com/in/anosha-ansari908", "https://github.com/codes0090"] }, { "@type": "Person", name: "Muhammad Umair Nasim", jobTitle: "Co-Founder", sameAs: ["https://www.linkedin.com/in/muhammad-umair-510a16172", "https://github.com/umairnaseem123"] }],
            sameAs: buildSocialLinks(social, "").map((l) => l.href),
            ...(serviceNames.length
              ? {
                  makesOffer: serviceNames.map((name) => ({
                    "@type": "Offer",
                    itemOffered: { "@type": "Service", name },
                  })),
                }
              : {}),
          }),
        },
      ],
    };
  },
  component: Home,
});

type IconT = ComponentType<{ className?: string }>;

function useHomeStats(): { value: string; label: string; icon: IconT }[] {
  const stats = useStats();
  return [
    { value: stats.clients, label: "Happy Clients", icon: Users },
    { value: stats.projects, label: "Projects Completed", icon: Layers },
    { value: stats.years, label: "Years Experience", icon: Award },
    { value: stats.replyTime, label: "Reply Time", icon: Clock },
  ];
}

const faqs = [
  {
    q: "How much does a project cost?",
    a: "Every project is priced from its scope. After a short conversation we send a written proposal with the price, timeline and what's included — before any work starts.",
  },
  {
    q: "How long does it take?",
    a: "It depends on the size of the project. We agree milestones and a target date in the proposal and keep you updated as we go.",
  },
  {
    q: "Do you work with clients outside Pakistan?",
    a: "Yes. We're a remote-first agency and work online with clients in different countries and time zones.",
  },
  {
    q: "Can I update the website myself?",
    a: "Yes, where it makes sense we build an admin area or use WordPress so your team can edit content without a developer.",
  },
  {
    q: "What happens after launch?",
    a: 'Bugs in what we built are fixed free for 30 days after launch, and you can reach us by email or WhatsApp in business hours (Mon–Sat, 9–6 PKT). Updates, backups, monitoring, content changes and new features are not part of that period; they go on a maintenance plan or are quoted separately. See "What support covers" above.',
  },
];

/** Dot pill used on the dark hero. */
function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 self-start rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-foreground">
      <span className="size-2 rounded-full bg-primary shadow-[0_0_10px_var(--teal)]" />
      {children}
    </span>
  );
}

function ArrowDot({ className }: { className?: string | undefined }) {
  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-button text-primary-foreground shadow-button transition-transform duration-300 group-hover:translate-x-0.5",
        className,
      )}
    >
      <ArrowRight className="size-4" />
    </span>
  );
}

const panel = "glass relative overflow-hidden rounded-[2rem] p-6 md:p-8";

function Home() {
  return (
    <div className="relative">
      <Hero />
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <StatsBar />
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-16 px-5 pb-12 pt-16 md:px-8 md:gap-20">
        <ServicesPanel />
        <AboutRow />
        <PortfolioPanel />
        <ProcessPanel />
        <SupportScope />
        <TechPanel />
        <TestimonialsRow />
        <FaqRow />
        <CtaBand />
      </div>
    </div>
  );
}

/* ---------------- Hero ---------------- */

function Hero() {
  const testimonials = useTestimonials();
  const stats = useStats();
  const { home } = useSite();
  return (
    <section className="theme-dark hero-band relative overflow-hidden">
      <HeroVideo />
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 pb-28 pt-12 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-32 lg:pt-16">
        <div>
          <div className="rise-in" style={{ ["--d" as string]: "0ms" }}>
            <Tag>Web Development &amp; Design Agency</Tag>
          </div>
          <h1 className="mt-6 text-4xl font-bold leading-[1.12] md:text-[2.6rem] xl:text-[3rem]">
            <span className="rise-in block" style={{ ["--d" as string]: "120ms" }}>
              Websites, Online Stores
            </span>
            <span className="rise-in block" style={{ ["--d" as string]: "220ms" }}>
              &amp; Custom Software
            </span>
            <span
              className="rise-in text-gradient-flow block pb-2"
              style={{ ["--d" as string]: "340ms" }}
            >
              Built to Grow Your Business
            </span>
          </h1>
          <p
            className="rise-in mt-5 max-w-xl text-lg text-muted-foreground"
            style={{ ["--d" as string]: "480ms" }}
          >
            {home.intro}
          </p>
          <div className="rise-in mt-8 flex flex-wrap gap-3" style={{ ["--d" as string]: "600ms" }}>
            <Button asChild variant="hero" size="xl" className="shine relative overflow-hidden">
              <Link to="/contact" data-track="quote">
                Get a Free Quote <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              variant="glass"
              size="xl"
              className="rounded-full hover:-translate-y-0.5"
            >
              <Link to="/services">Our Services</Link>
            </Button>
          </div>
          <div
            className="rise-in mt-8 flex items-center gap-4"
            style={{ ["--d" as string]: "720ms" }}
          >
            {testimonials.length > 0 && <ClientAvatars people={testimonials.slice(0, 4)} />}
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{stats.projects}</span> projects
              delivered · <WhatsAppInline />
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

function WhatsAppInline() {
  const { whatsappHref } = useSite();
  return (
    <a
      href={whatsappHref}
      target="_blank"
      rel="noreferrer"
      className="font-semibold text-primary hover:underline"
    >
      Chat on WhatsApp
    </a>
  );
}

/* ---------------- Stats bar (overlaps the hero) ---------------- */

function StatsBar() {
  const homeStats = useHomeStats();
  return (
    <Reveal className="theme-dark relative z-10 -mt-12 grid grid-cols-2 rounded-3xl border border-border bg-[#03171f] text-foreground shadow-[0_24px_50px_-20px_rgb(3_18_26/70%)] lg:grid-cols-4">
      {homeStats.map((s, i) => (
        <div
          key={s.label}
          className={cn(
            "flex items-center justify-center gap-4 px-4 py-5 md:py-6",
            i % 2 === 0 && "border-r border-border",
            i < 2 && "border-b border-border lg:border-b-0",
            i < 3 && "lg:border-r",
            i === 1 && "lg:border-r",
            i === 2 && "max-lg:border-r",
          )}
        >
          <s.icon className="size-9 shrink-0 text-primary" />
          <div>
            <p className="font-display text-2xl font-bold leading-none md:text-3xl">
              <CountUp value={s.value} />
            </p>
            <p className="mt-1 text-xs text-muted-foreground md:text-sm">{s.label}</p>
          </div>
        </div>
      ))}
    </Reveal>
  );
}

/* ---------------- About ---------------- */

const aboutPoints: { title: string; text: string; icon: IconT }[] = [
  { title: "Founder-Led Team", text: "Developers and designers on every project", icon: Users },
  { title: "Written Proposals", text: "Clear scope, price and timeline", icon: FileText },
  { title: "Client Focused", text: "Regular updates at every milestone", icon: Handshake },
  {
    title: "Support After Launch",
    text: "Bug fixes, then an optional care plan",
    icon: Headphones,
  },
];

function AboutRow() {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.05fr_0.95fr] lg:gap-10">
      <Reveal className="relative">
        <span
          aria-hidden
          className="absolute -inset-2 rounded-[2.75rem] border border-primary/50"
        />
        <OfficeScene className="relative aspect-[15/8] w-full rounded-[2.5rem] bg-card shadow-[0_24px_50px_-24px_rgb(3_18_26/60%)]" />
      </Reveal>

      <Reveal delay={100}>
        <Kicker>About Systivora</Kicker>
        <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
          Innovative Agency for a <span className="text-gradient">Digital World</span>
        </h2>
        <p className="mt-4 text-muted-foreground">
          Systivora Systems is a remote-first digital agency founded by developers and designers. We
          help businesses plan, design and build the websites and software they need — and we stay
          on hand after launch.
        </p>
        <Button asChild variant="hero" size="lg" className="mt-6 shine relative overflow-hidden">
          <Link to="/about">
            Learn More <span className="sr-only">about Systivora Systems</span> <ArrowRight />
          </Link>
        </Button>
      </Reveal>

      <Reveal delay={200} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {aboutPoints.map((p) => (
          <div key={p.title} className="glass card-pop flex items-center gap-4 rounded-2xl p-4">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-cyan">
              <p.icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">{p.title}</p>
              <p className="text-xs text-muted-foreground">{p.text}</p>
            </div>
          </div>
        ))}
      </Reveal>
    </div>
  );
}

/* ---------------- Services ---------------- */

function ServicesPanel() {
  const services = useServices()
    .filter((s) => s.showOnHome)
    .slice(0, 8);
  return (
    <section>
      <Reveal className="text-center">
        <Kicker center>Our Most Demanded Services</Kicker>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          What We Do <span className="text-gradient">Best</span>
        </h2>
      </Reveal>
      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s, i) => (
          <Reveal as="li" key={s.slug} delay={(i % 4) * 60}>
            <Link
              to="/services/$slug"
              params={{ slug: s.slug }}
              style={toneStyle(s.tone)}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 p-5 text-left text-slate-900 shadow-[0_8px_24px_-14px_rgba(15,118,110,0.3)] transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400 hover:shadow-[0_18px_40px_-16px_rgba(20,184,166,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal-300 via-cyan-400 to-teal-600 transition-transform duration-500 group-hover:scale-x-100"
              />
              <span className="grid size-12 place-items-center rounded-xl bg-white shadow-sm ring-1 ring-teal-200 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                <s.icon className="size-6 text-[color:var(--tone)]" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold leading-snug text-slate-900">{s.title}</h3>
              <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                {s.short}
              </p>
              <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-teal-700">
                Learn more
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
      <Reveal className="mt-8 text-center">
        <Button asChild variant="glass" size="lg" className="rounded-full border-primary/50">
          <Link to="/services">
            Explore All Services <ArrowRight />
          </Link>
        </Button>
      </Reveal>
    </section>
  );
}

/* ---------------- Portfolio ---------------- */

function PortfolioPanel() {
  const { projects } = useProjects();
  if (projects.length === 0) return null;
  return (
    <section className="grid gap-8 lg:grid-cols-[0.8fr_3.2fr] lg:items-center">
      <Reveal>
        <Kicker>Selected Work</Kicker>
        <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
          Our Latest <span className="text-gradient">Work</span>
        </h2>
        <p className="mt-3 text-muted-foreground">
          Recent websites, stores and apps we built for clients — a sample of what our services
          deliver.
        </p>
        <Button asChild variant="hero" size="lg" className="mt-6 shine relative overflow-hidden">
          <Link to="/portfolio">
            View All Projects <ArrowRight />
          </Link>
        </Button>
      </Reveal>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {projects.slice(0, 4).map((p, i) => (
          <Reveal as="li" key={p.slug} delay={i * 80}>
            <Link
              to="/portfolio/$slug"
              params={{ slug: p.slug }}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 text-slate-900 shadow-[0_8px_24px_-14px_rgba(15,118,110,0.3)] transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400 hover:shadow-[0_18px_40px_-16px_rgba(20,184,166,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 z-10 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal-300 via-cyan-400 to-teal-600 transition-transform duration-500 group-hover:scale-x-100"
              />
              <span className="flex items-center gap-1 bg-slate-100 px-3 py-1.5" aria-hidden="true">
                <span className="size-1.5 rounded-full bg-rose-300" />
                <span className="size-1.5 rounded-full bg-amber-300" />
                <span className="size-1.5 rounded-full bg-emerald-300" />
              </span>
              <span className="relative block aspect-[16/10] overflow-hidden bg-slate-200">
                <img
                  src={p.image}
                  alt={p.imageAlt}
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  width={400}
                  height={250}
                />
              </span>
              <span className="flex flex-1 flex-col p-3.5">
                <span className="block text-sm font-bold leading-snug text-slate-900">{p.title}</span>
                <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-600">
                  {p.subtitle}
                </span>
                <span className="mt-2.5 flex flex-wrap gap-1">
                  {p.tags.slice(0, 2).map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-teal-100 px-1.5 py-0.5 text-[0.65rem] font-medium text-teal-800"
                    >
                      {t}
                    </span>
                  ))}
                </span>
                <span className="mt-auto flex items-center justify-between pt-3 text-xs font-semibold text-teal-700">
                  View project
                  <ArrowDot />
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Master tech stack ---------------- */

function TechPanel() {
  return (
    <section className="flex flex-col gap-8">
      <Reveal className="mx-auto max-w-2xl text-center">
        <Kicker center>Our Tech Stack</Kicker>
        <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
          Tools We Use <span className="text-gradient">Every Day</span>
        </h2>
        <p className="mt-3 text-muted-foreground">
          A focused set of tools we work with on real client projects, grouped by service.
        </p>
      </Reveal>
      <MasterTechStack />
    </section>
  );
}

/* ---------------- Process ---------------- */

function ProcessPanel() {
  return (
    <section>
      <Reveal className="text-center">
        <Kicker center>How We Work</Kicker>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          Our <span className="text-gradient">{processSteps.length}-Step</span> Process
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          A clear workflow that keeps you informed from the first call to launch.
        </p>
      </Reveal>
      <ol className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {processSteps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 90} className="relative">
            <div
              style={toneStyle(s.tone)}
              className="group relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 p-4 pt-6 text-center text-slate-900 shadow-[0_8px_24px_-14px_rgba(15,118,110,0.3)] transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400 hover:shadow-[0_18px_40px_-16px_rgba(20,184,166,0.45)]"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal-300 via-cyan-400 to-teal-600 transition-transform duration-500 group-hover:scale-x-100"
              />
              <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-teal-400 to-teal-600 px-2 py-0.5 text-[0.65rem] font-bold text-white">
                0{i + 1}
              </span>
              <span className="mt-2 rounded-2xl bg-white p-1 shadow-sm ring-1 ring-teal-200 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                <ToneIcon icon={s.icon} tone={s.tone} />
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-900">{s.title}</h3>
              <p className="mt-1 text-[0.7rem] leading-snug text-slate-600">{s.text}</p>
            </div>
            {i < processSteps.length - 1 && (
              <ArrowRight className="absolute -right-3.5 top-10 z-10 hidden size-4 text-teal-600 lg:block" />
            )}
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

/* ---------------- Testimonials ---------------- */

function TestimonialsRow() {
  const testimonials = useTestimonials();
  const [start, setStart] = useState(0);
  const total = testimonials.length;
  const count = Math.min(3, total);

  useEffect(() => {
    if (total < 2) return;
    const t = window.setInterval(() => setStart((a) => (a + 1) % total), 6000);
    return () => window.clearInterval(t);
  }, [total]);

  if (total === 0) return null;
  const visible = Array.from({ length: count }, (_, k) => testimonials[(start + k) % total]!);
  const step = (d: number) => setStart((a) => (a + d + total) % total);

  return (
    <section>
      <Reveal className="text-center">
        <Kicker center>Testimonials</Kicker>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          What Our <span className="text-gradient">Clients Say</span>
        </h2>
      </Reveal>
      <div className="mt-8 flex items-center gap-3">
        {total > count && (
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous reviews"
            className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-[#03171f] text-white transition-colors hover:bg-primary hover:text-primary-foreground md:inline-flex"
          >
            <ChevronLeft className="size-5" />
          </button>
        )}
        <div className="grid flex-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((t, i) => (
            <figure
              key={`${t.id}-${i}`}
              className={cn(
                "group relative flex-col gap-4 overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 p-5 text-slate-900 shadow-[0_8px_24px_-14px_rgba(15,118,110,0.3)] transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400 hover:shadow-[0_18px_40px_-16px_rgba(20,184,166,0.45)]",
                i === 0 ? "flex" : i === 1 ? "hidden md:flex" : "hidden lg:flex",
              )}
            >
              <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal-300 via-cyan-400 to-teal-600 transition-transform duration-500 group-hover:scale-x-100" /><div className="flex items-start gap-4">
                <ClientAvatars people={[t]} />
                <blockquote className="text-sm leading-relaxed text-slate-700">"{t.text}"</blockquote>
              </div>
              <figcaption className="mt-auto flex items-end justify-between gap-3 pl-[3.75rem]">
                <span>
                  <span className="block text-sm font-bold text-slate-900">{t.name}</span>
                  <span className="text-xs text-slate-500">{t.role}</span>
                </span>
                <span className="flex gap-0.5 text-amber" aria-label={`${t.rating} star rating`}>
                  {Array.from({ length: t.rating }).map((_, k) => (
                    <Star key={k} className="size-3.5 fill-current" />
                  ))}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        {total > count && (
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next reviews"
            className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-[#03171f] text-white transition-colors hover:bg-primary hover:text-primary-foreground md:inline-flex"
          >
            <ChevronRight className="size-5" />
          </button>
        )}
      </div>
      {total > count && (
        <div className="mt-5 flex justify-center gap-2 md:hidden">
          {testimonials.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStart(i)}
              aria-label={`Show review from ${t.name}`}
              className={cn(
                "h-2 rounded-full transition-all duration-500",
                i === start ? "w-8 bg-primary" : "w-2 bg-muted-foreground/40",
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- Support scope ---------------- */

const supportIncluded = [
  "Free fixes for bugs in the work we delivered, for 30 days after launch",
  "Help and guidance by email or WhatsApp, Mon–Sat 9:00–18:00 (PKT)",
  "Help with deployment and handover of the finished project",
];
const supportExtra = [
  "Software updates, backups and uptime monitoring (maintenance plan)",
  "Content changes, design tweaks and new features (quoted per request)",
  "Problems caused by third-party services, hosting or changes made by others",
];

function SupportScope() {
  return (
    <section>
      <Reveal className="text-center">
        <Kicker center>After Launch</Kicker>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          What Support <span className="text-gradient">Covers</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Support is defined in writing before we start, so you know what is included and what is
          not.
        </p>
      </Reveal>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Reveal className={panel}>
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <CheckCircle2 className="size-5 text-cyan" /> Included with every project
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {supportIncluded.map((t) => (
              <li key={t} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-cyan" /> {t}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100} className={panel}>
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <CircleDollarSign className="size-5 text-muted-foreground" /> Maintenance plan or quoted
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {supportExtra.map((t) => (
              <li key={t} className="flex gap-2.5">
                <CircleDollarSign className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */

function FaqRow() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <Reveal className={panel}>
        <Kicker>FAQ</Kicker>
        <h2 className="mt-3 text-2xl font-bold md:text-3xl">
          Frequently Asked <span className="text-gradient">Questions</span>
        </h2>
        <Accordion type="single" collapsible className="mt-4">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q} className="border-border">
              <AccordionTrigger className="text-left text-base">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>

      <Reveal
        delay={120}
        className="theme-dark relative flex flex-col justify-center overflow-hidden rounded-[2rem] border border-border bg-gradient-cta p-6 text-foreground md:p-8"
      >
        <span className="mb-5 inline-flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <MessageCircleQuestion className="size-7" />
        </span>
        <h3 className="text-2xl font-bold">Still Have Questions?</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Send us a message and we'll get back to you.
        </p>
        <Button
          asChild
          variant="hero"
          size="lg"
          className="mt-5 self-start shine relative overflow-hidden"
        >
          <Link to="/contact">
            Contact Us <ArrowRight />
          </Link>
        </Button>
      </Reveal>
    </div>
  );
}

/* ---------------- CTA ---------------- */

function CtaBand() {
  return (
    <Reveal className="theme-dark relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-cta px-6 py-8 text-foreground shadow-glow md:px-10">
      <span
        aria-hidden
        className="absolute -right-16 -top-24 size-72 rounded-full bg-primary/25 blur-3xl pulse-glow"
      />
      <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
        <span className="inline-flex size-20 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
          <Rocket className="size-10" />
        </span>
        <div className="flex-1">
          <h2 className="text-2xl font-bold md:text-3xl">Ready to Start Your Next Project?</h2>
          <p className="mt-1 text-muted-foreground">
            Let's work together to bring your ideas to life.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="hero" size="xl" className="shine relative overflow-hidden">
            <Link to="/contact" data-track="quote">
              Get a Quote <ArrowRight />
            </Link>
          </Button>
          <Button
            asChild
            variant="glass"
            size="xl"
            className="rounded-full hover:-translate-y-0.5 hover:shadow-glow"
          >
            <Link to="/contact">
              <Phone className="text-primary" /> Contact Us
            </Link>
          </Button>
        </div>
      </div>
    </Reveal>
  );
}
