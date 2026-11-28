import type { ComponentType, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { ctaBtn, Eyebrow, Section, SectionHeading } from "./primitives";
import { CountUp, Reveal, ToneIcon, toneStyle, type Tone } from "./motion";
import { processSteps } from "@/lib/site-data";
import { useSite } from "@/hooks/use-site";
import { img } from "@/lib/images";
import { cn } from "@/lib/utils";

type IconT = ComponentType<{ className?: string }>;
export type Stat = { value: string; label: string; icon: IconT; tone: Tone };

const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` });

/** Curved light edge under a dark hero, with a thin glowing teal line along the curve. */
export function HeroWave() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-14 w-full md:h-24"
    >
      <defs>
        <linearGradient id="hero-wave-line" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#14c8b4" stopOpacity="0" />
          <stop offset="0.3" stopColor="#40ebd9" />
          <stop offset="0.75" stopColor="#14c8b4" />
          <stop offset="1" stopColor="#40ebd9" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 62 C 260 0, 520 118, 820 58 S 1250 10, 1440 66"
        fill="none"
        stroke="url(#hero-wave-line)"
        strokeWidth="2.5"
      />
      <path
        d="M0 78 C 280 20, 540 128, 840 74 S 1260 30, 1440 82"
        fill="none"
        stroke="url(#hero-wave-line)"
        strokeWidth="1"
        opacity="0.55"
      />
      <path
        d="M0 84 C 280 26, 540 134, 840 80 S 1260 36, 1440 88 L1440 121 L0 121 Z"
        fill="var(--page-bg)"
      />
    </svg>
  );
}

export type HeroVariant = "split" | "split-reverse" | "centered";

/**
 * Sub-page hero on a dark band. Three layouts keep pages from looking identical:
 * split (text left, visual right), split-reverse (visual left) and centered (text only,
 * with an optional strip of visuals below).
 */
export function PageHero({
  eyebrow,
  eyebrowIcon,
  title,
  text,
  image,
  visual,
  variant = "split",
  crumb,
  stats,
  children,
}: {
  eyebrow: string;
  eyebrowIcon?: IconT | undefined;
  title: ReactNode;
  text: ReactNode;
  /** Fallback picture, used when no `visual` is given. */
  image?: string | undefined;
  visual?: ReactNode | undefined;
  variant?: HeroVariant | undefined;
  crumb?: string | undefined;
  stats?: Stat[] | undefined;
  children?: ReactNode | undefined;
}) {
  const centered = variant === "centered";
  const reverse = variant === "split-reverse";
  const art =
    visual ??
    (image ? (
      <img
        src={image}
        alt={`${crumb ?? eyebrow} — Systivora Systems`}
        fetchPriority="high"
        decoding="async"
        className="relative w-full rounded-3xl border border-white/10 shadow-[0_30px_60px_-25px_rgb(0_0_0/75%)]"
        width={1200}
        height={700}
      />
    ) : null);

  const copy = (
    <div className={cn("relative z-10", centered && "mx-auto max-w-3xl text-center")}>
      {crumb && (
        <p
          className={cn(
            "rise-in mb-5 flex items-center gap-1.5 text-sm text-muted-foreground",
            centered && "justify-center",
          )}
          style={d(0)}
        >
          <Link to="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-primary">{crumb}</span>
        </p>
      )}
      <div className="rise-in" style={d(80)}>
        <Eyebrow icon={eyebrowIcon}>{eyebrow}</Eyebrow>
      </div>
      <h1
        className="rise-in mt-5 text-4xl font-bold leading-[1.1] md:text-5xl lg:text-[3.1rem]"
        style={d(200)}
      >
        {title}
      </h1>
      <p
        className={cn(
          "rise-in mt-5 text-base text-muted-foreground md:text-lg",
          centered ? "mx-auto max-w-2xl" : "max-w-lg",
        )}
        style={d(360)}
      >
        {text}
      </p>
      {children && (
        <div
          className={cn(
            "rise-in mt-8 flex flex-wrap items-center gap-3",
            centered && "justify-center",
          )}
          style={d(480)}
        >
          {children}
        </div>
      )}
      {stats && (
        <dl
          className={cn("rise-in mt-8 grid max-w-lg grid-cols-3 gap-3", centered && "mx-auto")}
          style={d(600)}
        >
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-start gap-1 rounded-2xl border border-border bg-white/[0.03] p-3"
            >
              <s.icon className="size-5 text-primary" />
              <dd className="font-display text-xl font-bold leading-none">
                <CountUp value={s.value} />
              </dd>
              <dt className="text-[0.7rem] text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </div>
  );

  return (
    <section
      className={cn(
        "theme-dark hero-band relative mb-4 overflow-hidden",
        centered ? "pattern-dots" : reverse ? "pattern-lines" : "pattern-grid",
      )}
    >
      <div
        className={cn(
          "mx-auto max-w-7xl px-5 md:px-8",
          centered
            ? "pb-24 pt-12 lg:pb-28 lg:pt-16"
            : "grid items-center gap-10 pb-24 pt-10 lg:pb-28 lg:pt-14",
          !centered && (reverse ? "lg:grid-cols-[1fr_1.05fr]" : "lg:grid-cols-[1.05fr_1fr]"),
        )}
      >
        {reverse && art && (
          <div className="rise-in relative order-2 lg:order-1" style={d(300)}>
            {art}
          </div>
        )}
        <div className={cn(reverse && "order-1 lg:order-2")}>{copy}</div>
        {!reverse && art && (
          <div className={cn("rise-in relative", centered && "mt-10")} style={d(300)}>
            {art}
          </div>
        )}
      </div>
      <HeroWave />
    </section>
  );
}

/** Main gradient call-to-action button for page heroes. */
export function HeroButton({
  to,
  children,
}: {
  to: "/services" | "/contact" | "/portfolio" | "/about" | "/products";
  children: ReactNode;
}) {
  return (
    <Button asChild variant="hero" size="xl" className={ctaBtn}>
      <Link to={to} {...(to === "/contact" ? { "data-track": "quote" } : {})}>
        {children} <ArrowRight className="transition-transform group-hover:translate-x-1" />
      </Link>
    </Button>
  );
}

/** Glass "Chat on WhatsApp" button with a pulsing WhatsApp badge. */
export function WhatsAppLink({ children = "Chat on WhatsApp" }: { children?: ReactNode }) {
  const { whatsappHref } = useSite();
  return (
    <Button
      asChild
      variant="glass"
      size="xl"
      className="group rounded-full hover:-translate-y-0.5 hover:shadow-glow"
    >
      <a href={whatsappHref} target="_blank" rel="noreferrer">
        <span className="relative inline-flex size-7 items-center justify-center rounded-full bg-success text-primary-foreground">
          <span className="absolute inset-0 animate-ping rounded-full bg-success/40" />
          <FaWhatsapp className="relative size-4" />
        </span>
        {children}
      </a>
    </Button>
  );
}

export function ProcessSteps({
  className,
  compact = false,
}: {
  className?: string | undefined;
  compact?: boolean | undefined;
}) {
  const list = (
    <ol
      className={cn(
        "relative grid gap-3",
        compact
          ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
          : "mt-12 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
      )}
    >
      {processSteps.map((s, i) => (
        <Reveal as="li" key={s.title} delay={i * 90} className="relative">
          <div
            style={toneStyle(s.tone)}
            className={cn(
              "group flex h-full flex-col items-center text-center",
              compact
                ? "rounded-2xl p-2 transition-colors hover:bg-primary/10"
                : "glass card-pop rounded-2xl p-5",
            )}
          >
            <span className="icon-float" style={d(i * 300)}>
              <ToneIcon icon={s.icon} tone={s.tone} size={compact ? "md" : "lg"} />
            </span>
            <span className="mt-3 font-display text-sm font-bold text-gradient">0{i + 1}</span>
            <h3 className={cn("font-semibold", compact ? "text-xs sm:text-sm" : "text-base")}>
              {s.title}
            </h3>
            <p
              className={cn(
                "mt-1 leading-snug text-muted-foreground",
                compact ? "text-[0.65rem]" : "text-xs",
              )}
            >
              {s.text}
            </p>
          </div>
          {i < processSteps.length - 1 && (
            <ArrowRight
              className={cn(
                "absolute -right-2.5 z-10 hidden size-4 text-cyan",
                compact ? "top-6 sm:block" : "top-12 lg:block",
              )}
            />
          )}
        </Reveal>
      ))}
    </ol>
  );
  if (compact) return <div className={className}>{list}</div>;
  return (
    <Section className={className}>
      <SectionHeading
        eyebrow="How We Work"
        title={
          <>
            Our <span className="text-gradient">{processSteps.length}-Step</span> Process
          </>
        }
        text="A clear workflow that keeps you informed at every stage."
      />
      {list}
    </Section>
  );
}

/** Closing call-to-action band, same look as the home page one. */
export function CtaBanner({
  title,
  text,
  image,
  eyebrow,
  primary = "Get a Free Quote",
  className,
}: {
  title: ReactNode;
  text: ReactNode;
  image?: string | undefined;
  eyebrow?: string | undefined;
  primary?: string | undefined;
  className?: string | undefined;
}) {
  const { telHref } = useSite();
  return (
    <Section className={cn("py-10 md:py-12", className)}>
      <Reveal className="theme-dark relative overflow-hidden rounded-[2rem] border border-primary/40 bg-gradient-cta px-6 py-8 text-foreground shadow-glow md:px-10">
        <span
          aria-hidden
          className="absolute -right-16 -top-20 size-64 rounded-full bg-primary/25 blur-3xl pulse-glow"
        />
        <span
          aria-hidden
          className="absolute -bottom-24 left-10 size-64 rounded-full bg-primary/15 blur-3xl pulse-glow"
        />
        <div className="relative flex flex-col items-center gap-6 text-center lg:flex-row lg:text-left">
          {image ? (
            <img
              src={image}
              alt=""
              className="fade-edges bob w-28 shrink-0 md:w-36"
              width={160}
              height={120}
              loading="lazy"
            />
          ) : (
            <div className="flex items-center gap-3">
              <img
                src={img.mark}
                alt=""
                width={512}
                height={446}
                className="h-14 w-auto drop-glow"
              />
              <span className="flex flex-col font-display text-2xl font-bold leading-[1.05]">
                <span>Systivora</span>
                <span className="text-gradient">Systems</span>
              </span>
            </div>
          )}
          <div className="flex-1">
            {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
            <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
            <p className="mt-1 text-muted-foreground">{text}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              asChild
              variant="hero"
              size="xl"
              className="group shine relative overflow-hidden"
            >
              <Link to="/contact" data-track="quote">
                {primary} <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button
              asChild
              variant="glass"
              size="xl"
              className="rounded-full hover:-translate-y-0.5 hover:shadow-glow"
            >
              <a href={telHref}>
                <Phone /> Call Now
              </a>
            </Button>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

/** Looping count-up stat cards with colourful icons. */
export function StatsRow({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 90}>
          <div
            style={toneStyle(s.tone)}
            className="glass card-pop group flex items-center gap-4 rounded-2xl p-5"
          >
            <ToneIcon icon={s.icon} tone={s.tone} />
            <div>
              <p className="font-display text-2xl font-bold md:text-3xl">
                <CountUp value={s.value} />
              </p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
