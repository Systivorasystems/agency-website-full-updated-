import { pageHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kicker } from "@/components/site/primitives";
import { CtaBanner, HeroButton, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import { processSteps, serviceGroups, whyUs } from "@/lib/site-data";
import { useServices } from "@/hooks/use-site";
import { ServiceSpotlightCard } from "@/components/site/ServiceSpotlightCard";

export const Route = createFileRoute("/services")({
  head: () => ({
    ...pageHead(
      "/services",
      "Web Development, Design & SEO Services | Systivora Systems",
      "Explore web and app development, e-commerce, website maintenance, UI/UX, graphic design, video editing, WordPress and SEO services worldwide.",
    ),
    links: [
      ...pageHead(
        "/services",
        "Web Development, Design & SEO Services | Systivora Systems",
        "Explore web and app development, e-commerce, website maintenance, UI/UX, graphic design, video editing, WordPress and SEO services worldwide.",
      ).links,
    ],
  }),
  component: Services,
});

function Services() {
  const services = useServices();
  // The first service of each group carries the group's id so /services#id links still scroll.
  const anchors = new Map<string, string>();
  for (const g of serviceGroups) {
    const first = services.find((s) => s.group === g.id);
    if (first) anchors.set(first.slug, g.id);
  }
  return (
    <div className="relative">
      <PageHero
        crumb="Services"
        eyebrow="Our Services"
        title={
          <>
            Our Most Demanded <br />
            <span className="text-gradient-flow block pb-1">Services</span>
          </>
        }
        text="We provide end-to-end web, design and growth services to help your business get online, stand out and succeed."
        visual={<div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-[2rem] border border-teal-400/40 shadow-[0_24px_60px_-20px_rgba(45,212,191,0.55)]"><img src="/images/services-cube.webp" alt="Glass cube with Systivora logo surrounded by web, software and analytics screens" width={1344} height={756} loading="eager" className="aspect-[16/9] w-full object-cover" /></div>}
      >
        <HeroButton to="/contact">Get Started Today</HeroButton>
        <Button asChild variant="glass" size="xl" className="rounded-full">
          <Link to="/portfolio">View Our Work</Link>
        </Button>
      </PageHero>

      <div className="mx-auto flex max-w-7xl flex-col gap-16 px-5 pb-10 md:px-8">
        {/* What we offer */}
        <section>
          <Reveal className="text-center">
            <Kicker center>Our Services</Kicker>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              What We <span className="text-gradient">Offer</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
              From first idea to launch and beyond, each service is scoped and priced in writing
              before work starts.
            </p>
          </Reveal>
          <ul
            className={`mt-10 grid gap-4 sm:grid-cols-2 ${services.length % 4 === 1 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}
          >
            {services.map((s, i) => (
              <Reveal as="li" key={s.slug} delay={(i % 4) * 70} className="scroll-mt-24">
                {anchors.get(s.slug) && (
                  <span id={anchors.get(s.slug)} className="absolute -top-24" aria-hidden />
                )}
                <ServiceSpotlightCard service={s} index={i} />
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Process band */}
        <Reveal className="theme-dark relative overflow-hidden rounded-[2.5rem] border border-primary/30 bg-gradient-cta p-6 text-foreground shadow-glow md:p-10">
          <span
            aria-hidden
            className="absolute -left-16 -top-24 size-72 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="relative grid gap-8 lg:grid-cols-[0.8fr_2.2fr] lg:items-center">
            <div>
              <Kicker>Our Workflow</Kicker>
              <h2 className="mt-3 text-3xl font-bold leading-tight">
                Our Development <span className="text-gradient">Process</span>
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                A simple, transparent process that turns your idea into a finished product.
              </p>
              <Button asChild variant="hero" size="lg" className="mt-5">
                <Link to="/contact">
                  Start a Project <ArrowRight />
                </Link>
              </Button>
            </div>
            <ol className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
              {processSteps.map((st, i) => (
                <li key={st.title} className="relative text-center">
                  <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full border-2 border-primary/60 bg-primary/10 text-primary shadow-[0_0_24px_-6px_rgb(46_230_211/60%)]">
                    <st.icon className="size-7" />
                  </span>
                  <p className="mt-3 font-display text-lg font-bold">0{i + 1}</p>
                  <h3 className="text-sm font-semibold">{st.title}</h3>
                  <p className="mt-1 text-[0.7rem] leading-snug text-muted-foreground">{st.text}</p>
                  {i < processSteps.length - 1 && (
                    <ArrowRight className="absolute -right-4 top-6 hidden size-4 text-primary lg:block" />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        {/* Why choose */}
        <section>
          <Reveal className="text-center">
            <Kicker center>Why Choose Systivora?</Kicker>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Your Growth, <span className="text-gradient">Our Priority</span>
            </h2>
          </Reveal>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {whyUs.map((w, i) => (
              <Reveal as="li" key={w.title} delay={i * 70}>
                <div className="glass card-pop flex h-full flex-col items-center rounded-2xl p-5 text-center">
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-cyan">
                    <w.icon className="size-6" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold leading-snug">{w.title}</h3>
                  <p className="mt-1.5 text-xs text-muted-foreground">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </section>
      </div>

      <CtaBanner
        title={
          <>
            Ready to Start Your <span className="text-gradient">Next Project?</span>
          </>
        }
        text="Let's work together to bring your ideas to life."
        primary="Get a Quote"
      />
    </div>
  );
}
