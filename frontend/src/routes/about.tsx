import { OfficeScene } from "@/components/site/OfficeScene";
import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Eye,
  Gem,
  Lightbulb,
  Rocket,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { SiGithub } from "react-icons/si";
import { Kicker } from "@/components/site/primitives";
import { CtaBanner, HeroButton, PageHero } from "@/components/site/blocks";
import { CountUp, Reveal, type Tone } from "@/components/site/motion";
import { whyUs } from "@/lib/site-data";
import { useStats } from "@/hooks/use-stats";
import { img } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { TeamSection } from "@/components/site/TeamSection";

export const Route = createFileRoute("/about")({
  head: () => ({
    ...pageHead(
      "/about",
      "About Our Digital Agency | Systivora Systems",
      "Meet the founders of Systivora Systems, a remote digital agency delivering web development, design and technology services for clients worldwide.",
    ),
    links: [
      ...pageHead(
        "/about",
        "About Our Digital Agency | Systivora Systems",
        "Meet the founders of Systivora Systems, a remote digital agency delivering web development, design and technology services for clients worldwide.",
      ).links,
    ],
  }),
  component: About,
});

const pillars: { title: string; icon: typeof Rocket; tone: Tone; text: string }[] = [
  {
    title: "Our Mission",
    icon: Rocket,
    tone: "rose",
    text: "To empower businesses with innovative technology and creative solutions.",
  },
  {
    title: "Our Vision",
    icon: Eye,
    tone: "violet",
    text: "To be the long-term technology partner growing businesses can rely on.",
  },
  {
    title: "Our Values",
    icon: Gem,
    tone: "cyan",
    text: "Innovation, quality, collaboration and customer success.",
  },
];

/** Each founder's own profiles: GitHub, LinkedIn and WhatsApp only. */
function founderLinks(github: string | null, linkedin: string | null, whatsapp: string) {
  const links: { label: string; icon: typeof SiGithub; href: string; tone: Tone }[] = [];
  if (github) links.push({ label: "GitHub", icon: SiGithub, href: github, tone: "violet" });
  if (linkedin) links.push({ label: "LinkedIn", icon: FaLinkedinIn, href: linkedin, tone: "blue" });
  links.push({
    label: "WhatsApp",
    icon: FaWhatsapp,
    href: `https://wa.me/${whatsapp}`,
    tone: "emerald",
  });
  return links;
}

const founders = [
  {
    name: "Anosha Ansari",
    role: "Founder",
    photo: "/images/founder-anosha.webp",
    tone: "magenta" as Tone,
    bio: "A creative mind with a passion for technology, design and innovation. Anosha brings fresh ideas, strong leadership and a commitment to building excellence at Systivora Systems.",
    links: founderLinks(
      "https://github.com/codes0090",
      "https://www.linkedin.com/in/anosha-ansari908",
      "923170939872",
    ),
  },
  {
    name: "Mubashir Ansari",
    role: "Co-Founder",
    photo: "/images/founder-mubashir.webp",
    tone: "cyan" as Tone,
    bio: "A dedicated WordPress developer who builds fast, secure and easy-to-manage websites. Mubashir turns client requirements into polished custom themes, plugins and WooCommerce stores that businesses can run with confidence.",
    links: founderLinks(null, null, "923702914891"),
  },
  {
    name: "Umair Nasim",
    role: "Co-Founder",
    photo: "/images/founder-umair.webp",
    tone: "blue" as Tone,
    bio: "A skilled developer and tech enthusiast, Umair leads the technical direction of Systivora Systems, turning ideas into impactful digital solutions for clients worldwide.",
    links: founderLinks(
      "https://github.com/umairnaseem123",
      "https://www.linkedin.com/in/muhammad-umair-510a16172",
      "923303838208",
    ),
  },
];

const journey: { title: string; icon: typeof Rocket }[] = [
  { title: "Big Dreams", icon: Rocket },
  { title: "Smart Solutions", icon: Lightbulb },
  { title: "Growing Together", icon: Trophy },
];

function About() {
  const stats = useStats();
  const impact = [
    { value: stats.clients, label: "Happy Clients", icon: Users },
    { value: stats.projects, label: "Projects Completed", icon: Briefcase },
    { value: stats.years, label: "Years Experience", icon: Star },
    { value: stats.replyTime, label: "Reply Time", icon: Clock },
  ];
  return (
    <div className="relative">
      <PageHero
        crumb="About Us"
        eyebrow="About Us"
        title={
          <>
            About <br />
            <span className="text-gradient-flow block pb-1">Systivora Systems</span>
          </>
        }
        text={
          <>
            <span className="mb-2 block text-lg font-semibold text-foreground">
              Innovative Ideas. Powerful Solutions.
            </span>
            We are a forward-thinking digital agency working with clients worldwide, dedicated to
            building innovative, scalable and user-friendly websites and software for businesses.
          </>
        }
        visual={<div className="relative mx-auto w-full max-w-2xl animate-[float_6s_ease-in-out_infinite] overflow-hidden rounded-[2rem] border border-teal-400/40 shadow-[0_24px_60px_-20px_rgba(45,212,191,0.55)] motion-reduce:animate-none"><img src="/images/about-office.webp" alt="Systivora Systems modern office reception with illuminated logo" width={1600} height={900} loading="eager" className="aspect-[16/9] w-full object-cover" /></div>}
      >
        <HeroButton to="/services">Explore Our Services</HeroButton>
      </PageHero>

      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-5 pb-10 md:px-8">
        {/* Founders banner */}
        <Reveal className="theme-dark relative overflow-hidden rounded-[2.5rem] border border-primary/30 bg-gradient-cta p-6 text-foreground shadow-glow md:p-10">
          <span
            aria-hidden
            className="absolute -right-20 -top-24 size-80 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="relative">
            <Kicker>Our Founders</Kicker>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Meet the People <span className="text-gradient">Behind Your Project</span>
            </h2>
          </div>
          <div className="relative mt-8 grid gap-6 lg:grid-cols-3">
            {founders.map((f) => (
              <article
                key={f.name}
                className="grid overflow-hidden rounded-3xl border border-border bg-white/[0.04] sm:grid-cols-[1fr_11rem] lg:flex lg:flex-col"
              >
                <div className="flex flex-col justify-center p-6 lg:flex-1">
                  <span className="text-sm font-semibold text-primary">{f.role}</span>
                  <h3 className="mt-1 text-2xl font-bold">{f.name}</h3>
                  <p className="mt-3 text-sm text-muted-foreground">{f.bio}</p>
                  <div className="mt-5 flex gap-2">
                    {f.links.map((l) => (
                      <a
                        key={l.label}
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${f.name} on ${l.label}`}
                        className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground/80 transition-colors hover:border-primary hover:text-primary"
                      >
                        <l.icon className="size-4" />
                      </a>
                    ))}
                  </div>
                </div>
                <div className="relative order-first min-h-72 sm:order-none sm:min-h-48 lg:order-first lg:aspect-[4/5] lg:min-h-0 lg:shrink-0">
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(circle_at_50%_70%,rgb(46_230_211/30%),transparent_70%)]"
                  />
                  <img
                    src={f.photo}
                    alt={`${f.name}, ${f.role} of Systivora Systems`}
                    width={640}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                </div>
              </article>
            ))}
          </div>
        </Reveal>

        <TeamSection />

        {/* Journey + pillars */}
        <section className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-center">
          <Reveal>
            <Kicker>Our Journey</Kicker>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Who <span className="text-gradient">We</span> Are
            </h2>
            <p className="mt-4 text-muted-foreground">
              Systivora Systems is a remote-first digital agency led by its founder and two co-founders. We help
              businesses plan, design and build websites, online stores and custom software â€” and we
              stay involved after launch.
            </p>
            <p className="mt-3 text-muted-foreground">
              Clients work directly with the people doing the work, get a written proposal before
              anything starts, and see progress at every milestone.
            </p>
            <Button asChild variant="hero" size="lg" className="mt-6">
              <Link to="/portfolio">
                See Our Work <ArrowRight />
              </Link>
            </Button>
          </Reveal>
          <Reveal delay={120}>
            <ol className="relative flex flex-col gap-6 border-l-2 border-primary/50 pl-8">
              {journey.map((j) => (
                <li key={j.title} className="relative flex items-center gap-4">
                  <span className="absolute -left-[2.55rem] size-3 rounded-full bg-primary shadow-[0_0_10px_var(--teal)]" />
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-cyan">
                    <j.icon className="size-6" />
                  </span>
                  <span className="font-semibold">{j.title}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>

        <Reveal>
          <OfficeScene className="w-full rounded-[2rem] border border-border bg-card shadow-card" />
        </Reveal>

        <ul className="grid gap-4 md:grid-cols-3">
          {pillars.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 100}>
              <article className="glass card-pop flex h-full items-center gap-4 rounded-2xl p-5">
                <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-cyan">
                  <p.icon className="size-7" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{p.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>

        {/* Why us */}
        <section className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <Kicker>Why Choose Systivora?</Kicker>
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
              Your Trusted <span className="text-gradient">Digital Partner</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              We combine creativity, technology and dedication to deliver results you can measure.
            </p>
            <ul className="mt-6 space-y-3.5">
              {whyUs.map((w) => (
                <li key={w.title} className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-cyan" />
                  <span>
                    <span className="block font-semibold leading-tight">{w.title}</span>
                    <span className="text-sm text-muted-foreground">{w.text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Button asChild variant="hero" size="lg" className="mt-7">
              <Link to="/contact" data-track="quote">
                Get a Quote <ArrowRight />
              </Link>
            </Button>
          </Reveal>
          <Reveal
            delay={120}
            className="theme-dark relative overflow-hidden rounded-[2.5rem] border border-primary/30 bg-gradient-cta p-4 text-foreground shadow-glow md:p-8"
          >
            <img src="/images/about-team.webp" alt="Systivora Systems team in a meeting room with the illuminated logo on the wall" width={1600} height={900} loading="lazy" className="aspect-[16/9] w-full rounded-[1.75rem] object-cover" />
          </Reveal>
        </section>

        {/* Impact strip */}
        <Reveal className="theme-dark grid grid-cols-2 rounded-3xl border border-border bg-[#03171f] text-foreground shadow-glow lg:grid-cols-4">
          {impact.map((s, i) => (
            <div
              key={s.label}
              className={
                "flex items-center justify-center gap-4 px-4 py-6" +
                (i < 3 ? " lg:border-r lg:border-border" : "") +
                (i % 2 === 0 ? " max-lg:border-r max-lg:border-border" : "") +
                (i < 2 ? " max-lg:border-b max-lg:border-border" : "")
              }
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
      </div>

      <CtaBanner
        title={
          <>
            Let's Build Something <span className="text-gradient">Amazing</span> Together.
          </>
        }
        text="Have a project in mind? Get in touch with us today, wherever you are."
        primary="Contact Us"
      />
    </div>
  );
}
