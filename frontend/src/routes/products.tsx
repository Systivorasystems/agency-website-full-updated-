import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Boxes, CircleDashed, Clock, Package, Target, Users } from "lucide-react";
import { AmbientGlow, panel } from "@/components/site/primitives";
import { DemoRequestDialog } from "@/components/site/DemoRequestDialog";
import { HeroButton, PageHero, WhatsAppLink, type Stat } from "@/components/site/blocks";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { Reveal, toneStyle, type Tone } from "@/components/site/motion";
import type { PRODUCTS } from "@backend/enquiry-schema";
import { img } from "@/lib/images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/products")({
  head: () => ({
    ...pageHead(
      "/products",
      "ERP & Solar Management Products | Systivora Systems",
      "Discover upcoming ERP and solar management products from Systivora Systems. Explore planned features and request a demonstration.",
    ),
    links: [
      ...pageHead(
        "/products",
        "ERP & Solar Management Products | Systivora Systems",
        "Discover upcoming ERP and solar management products from Systivora Systems. Explore planned features and request a demonstration.",
      ).links,
      { rel: "preload", as: "image", href: img.productsHero, fetchPriority: "high" },
    ],
  }),
  component: Products,
});

const products: {
  name: (typeof PRODUCTS)[number];
  tagline: string;
  image: string;
  tone: Tone;
  text: string;
  problem: string;
  audience: string;
  features: string[];
  badge: string;
}[] = [
  {
    name: "ERP System",
    tagline: "Your Business, Our Smart Solution",
    image: img.productErp,
    tone: "violet",
    text: "An easy-to-use ERP system to manage day-to-day business operations in one place.",
    problem:
      "Many growing businesses run HR, accounts and stock on separate spreadsheets, which makes reporting slow and mistakes easy.",
    audience: "Small and medium businesses that want one system for their core operations.",
    features: [
      "HR, accounts and inventory modules",
      "Reports and analytics",
      "Role-based user access",
    ],
    badge: "Smart Business Management",
  },
  {
    name: "Solar System",
    tagline: "Harness the Power of the Sun",
    image: img.productSolar,
    tone: "amber",
    text: "A management platform for solar energy systems, focused on monitoring and savings.",
    problem:
      "Solar owners and installers often have little visibility into how much energy a system produces and saves.",
    audience: "Homeowners, businesses and solar installers.",
    features: [
      "Energy production and savings tracking",
      "System monitoring dashboard",
      "Installation and maintenance records",
    ],
    badge: "Clean Energy. Green Tomorrow.",
  },
];

const heroStats: Stat[] = [
  { value: "2", label: "Products", icon: Package, tone: "violet" },
  { value: "6", label: "Planned Features", icon: Boxes, tone: "sky" },
  { value: "Soon", label: "Launching", icon: Clock, tone: "amber" },
];

function Products() {
  return (
    <div className="relative">
      <AmbientGlow />
      <PageHero
        crumb="Products"
        eyebrow="Our Products"
        eyebrowIcon={Package}
        title={
          <>
            Innovative Products <br />
            for a <span className="text-gradient-flow">Smarter Tomorrow</span>
          </>
        }
        text="Two products we are building in-house. Both are in development — book a demo to see progress and share what you need."
        variant="split-reverse"
        visual={<div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-[2rem] border border-teal-400/40 shadow-[0_24px_60px_-20px_rgba(45,212,191,0.55)]"><img src="/images/products-hero.webp" alt="Systivora Systems product suite: DevKit, Analytics, Software Suite, Cloud and Secure" width={1600} height={900} loading="eager" className="aspect-[16/9] w-full object-cover" /></div>}
        stats={heroStats}
      >
        <HeroButton to="/services">Explore Our Services</HeroButton>
        <WhatsAppLink />
      </PageHero>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-6 md:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {products.map((p, i) => (
            <Reveal key={p.name} delay={i * 120}>
              <article
                style={toneStyle(p.tone)}
                className={cn(panel, "card-pop group flex h-full flex-col border-primary/50")}
              >
                <span
                  aria-hidden
                  className="tone-wash absolute -left-10 -top-10 size-64 opacity-40 transition-opacity duration-700 group-hover:opacity-80"
                />
                <div className="relative grid flex-1 items-center gap-6 sm:grid-cols-[1fr_1.15fr]">
                  <img
                    src={p.image}
                    alt={`${p.name} concept illustration`}
                    className="fade-edges float-slow w-full rounded-2xl transition-transform duration-700 group-hover:scale-105"
                    width={330}
                    height={280}
                    loading="lazy"
                  />
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/50 bg-primary/20 px-3 py-1 text-xs font-semibold">
                      <Clock className="size-3.5 text-cyan" /> Coming Soon
                    </span>
                    <h2 className="mt-3 text-3xl font-bold">{p.name}</h2>
                    <p className="text-base text-foreground/80">{p.tagline}</p>
                    <p className="mt-3 text-sm text-muted-foreground">{p.text}</p>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Planned features
                    </p>
                    <ul className="mt-2 space-y-2 text-sm">
                      {p.features.map((f) => (
                        <li key={f} className="group/item flex items-center gap-2">
                          <CircleDashed className="size-4 shrink-0 text-cyan transition-transform group-hover/item:scale-125" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <dl className="relative mt-6 grid gap-3 rounded-2xl border border-border/70 bg-background/30 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="flex items-center gap-1.5 font-semibold">
                      <Target className="size-4 text-cyan" /> The problem
                    </dt>
                    <dd className="mt-1 text-muted-foreground">{p.problem}</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 font-semibold">
                      <Users className="size-4 text-cyan" /> Built for
                    </dt>
                    <dd className="mt-1 text-muted-foreground">{p.audience}</dd>
                  </div>
                </dl>

                <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3">
                  <span className="glass rounded-full px-4 py-2 text-sm font-medium">
                    {p.badge}
                  </span>
                  <DemoRequestDialog product={p.name} />
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="theme-dark relative overflow-hidden rounded-[2rem] border border-primary/30 bg-[#05202a] px-6 py-8 text-foreground shadow-card md:px-10">
          <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_1.2fr]">
            <div className="text-center lg:text-left">
              <h2 className="text-2xl font-bold md:text-3xl">Be the First to Know</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Get updates on our new products and innovations.
              </p>
            </div>
            <NewsletterForm />
          </div>
        </Reveal>
      </div>
    </div>
  );
}
