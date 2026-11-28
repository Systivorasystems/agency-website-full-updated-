import type { ComponentType, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pill label with a glowing gradient dot, same as the home page section tags. */
export function Eyebrow({
  children,
  className,
  icon: Icon,
}: {
  children: ReactNode;
  className?: string | undefined;
  icon?: ComponentType<{ className?: string }> | undefined;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 self-start rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-foreground",
        className,
      )}
    >
      {Icon ? (
        <Icon className="size-3.5 text-cyan" />
      ) : (
        <span className="size-2.5 rounded-full bg-gradient-brand shadow-[0_0_10px_var(--teal)]" />
      )}
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "center",
  className,
}: {
  eyebrow?: string | undefined;
  title: ReactNode;
  text?: ReactNode | undefined;
  align?: "center" | "left" | undefined;
  className?: string | undefined;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">{title}</h2>
      {text && <p className="mt-3 text-muted-foreground">{text}</p>}
    </div>
  );
}

/** Small teal "— Label" line above section titles. */
export function Kicker({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-cyan">
      <span className="h-px w-7 bg-primary" />
      {children}
      {center && <span className="h-px w-7 bg-primary" />}
    </span>
  );
}

/** Small round arrow that lights up when its `group` parent is hovered. */
export function ArrowDot({ className }: { className?: string | undefined }) {
  return (
    <span
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-background/40 text-muted-foreground transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-transparent group-hover:bg-gradient-button group-hover:text-primary-foreground group-hover:shadow-button",
        className,
      )}
    >
      <ArrowRight className="size-3.5" />
    </span>
  );
}

/** Rounded glass panel used for every big block on the sub-pages. */
export const panel = "glass relative overflow-hidden rounded-[2rem] p-6 md:p-8";

/** Animated multi-colour gradient with a light sweep, for the main buttons. */
export const ctaBtn = "bg-gradient-flow rounded-full shine relative overflow-hidden";

export function IconTile({
  icon: Icon,
  className,
  size = "md",
}: {
  icon: ComponentType<{ className?: string }>;
  className?: string | undefined;
  size?: "sm" | "md" | "lg" | undefined;
}) {
  const box = { sm: "size-10 rounded-xl", md: "size-14 rounded-2xl", lg: "size-16 rounded-2xl" }[
    size
  ];
  const ico = { sm: "size-5", md: "size-7", lg: "size-8" }[size];
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center bg-gradient-button text-primary-foreground shadow-button",
        box,
        className,
      )}
    >
      <span className="absolute inset-0 rounded-[inherit] bg-gradient-to-b from-foreground/25 to-transparent" />
      <Icon className={cn("relative", ico)} />
    </span>
  );
}

export function Section({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string | undefined;
  id?: string | undefined;
}) {
  return (
    <section
      id={id}
      className={cn("mx-auto w-full max-w-7xl px-5 py-16 md:px-8 md:py-20", className)}
    >
      {children}
    </section>
  );
}

/** Blurred colour blobs behind a whole page, like the home page. */
export function AmbientGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <span className="absolute -left-40 top-24 size-[26rem] rounded-full bg-primary/15 blur-3xl pulse-glow" />
      <span className="absolute -right-32 top-[44rem] size-[24rem] rounded-full bg-primary/10 blur-3xl pulse-glow" />
      <span className="absolute -left-32 top-[90rem] size-[22rem] rounded-full bg-primary/10 blur-3xl pulse-glow" />
    </div>
  );
}

/** Overlapping round client photos (initials when no photo) with an optional "+N" bubble. */
export function ClientAvatars({
  people,
  extra,
  size = "md",
  className,
}: {
  people: { name: string; photo: string | null }[];
  extra?: string | undefined;
  size?: "sm" | "md";
  className?: string | undefined;
}) {
  const dim = size === "sm" ? "size-9" : "size-11";
  const ring =
    "relative rounded-full border-2 border-background shadow-button transition-transform duration-300 hover:z-20 hover:-translate-y-1 hover:scale-110";
  return (
    <div className={cn("flex items-center -space-x-3", className)}>
      {people.map((p, i) =>
        p.photo ? (
          <img
            key={p.name}
            src={p.photo}
            alt={p.name}
            title={p.name}
            width={88}
            height={88}
            loading="lazy"
            style={{ zIndex: people.length - i }}
            className={cn(dim, ring, "object-cover")}
          />
        ) : (
          <span
            key={p.name}
            title={p.name}
            role="img"
            aria-label={p.name}
            style={{ zIndex: people.length - i }}
            className={cn(
              dim,
              ring,
              "inline-flex items-center justify-center bg-gradient-button text-xs font-bold text-primary-foreground",
            )}
          >
            {initials(p.name)}
          </span>
        ),
      )}
      {extra && (
        <span
          className={cn(
            dim,
            "relative inline-flex items-center justify-center rounded-full border-2 border-background bg-gradient-button text-xs font-bold text-primary-foreground",
          )}
        >
          {extra}
        </span>
      )}
    </div>
  );
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
