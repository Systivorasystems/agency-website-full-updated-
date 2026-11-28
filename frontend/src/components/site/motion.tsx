import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/* ---------- Colourful icon tiles ---------- */

export type Tone =
  "cyan" | "amber" | "emerald" | "magenta" | "rose" | "sky" | "violet" | "orange" | "blue";

// Every tone resolves to the brand teal: icons stay on-palette while the data keeps its tone names.
const toneVar: Record<Tone, string> = {
  cyan: "var(--teal)",
  amber: "var(--teal)",
  emerald: "var(--teal)",
  magenta: "var(--teal)",
  rose: "var(--teal)",
  sky: "var(--teal)",
  violet: "var(--teal)",
  orange: "var(--teal)",
  blue: "var(--teal)",
};

/** Inline style that sets the --tone colour used by card-pop / tone-glow. */
export function toneStyle(tone: Tone): CSSProperties {
  return { "--tone": toneVar[tone] } as CSSProperties;
}

export function ToneIcon({
  icon: Icon,
  tone,
  size = "md",
  className,
}: {
  icon: ComponentType<{ className?: string }>;
  tone: Tone;
  size?: "sm" | "md" | "lg" | undefined;
  className?: string | undefined;
}) {
  const box = { sm: "size-10 rounded-xl", md: "size-12 rounded-2xl", lg: "size-14 rounded-2xl" }[
    size
  ];
  const ico = { sm: "size-5", md: "size-6", lg: "size-7" }[size];
  return (
    <span
      style={toneStyle(tone)}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center border border-primary/25 bg-primary/10 text-cyan transition-transform duration-300 group-hover:scale-105",
        box,
        className,
      )}
    >
      <Icon className={ico} />
    </span>
  );
}

/* ---------- Scroll reveal ---------- */

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string | undefined;
  delay?: number | undefined;
  as?: "div" | "section" | "li" | undefined;
}) {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    el.dataset["reveal"] = "hidden";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.style.transitionDelay = `${delay}ms`;
          el.dataset["reveal"] = "shown";
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className}>
      {children}
    </Tag>
  );
}

/* ---------- Looping count-up number ---------- */

/** Splits "500+" into 500 and "+", "1.2K" into 1.2 and "K". */
export function parseCount(value: string): {
  target: number;
  prefix: string;
  suffix: string;
  decimals: number;
} {
  const m = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return { target: 0, prefix: "", suffix: value, decimals: 0 };
  const num = m[2] ?? "0";
  return {
    prefix: m[1] ?? "",
    target: Number(num),
    suffix: m[3] ?? "",
    decimals: num.includes(".") ? (num.split(".")[1]?.length ?? 0) : 0,
  };
}

/** Ratios like "24/7" read wrong mid-count ("16/7"), so values whose suffix holds a digit stay static. */
export function isCountable(value: string): boolean {
  const { target, suffix } = parseCount(value);
  return target > 0 && !/\d/.test(suffix);
}

/**
 * Counts from 0 up to the value once it scrolls into view, holds, then starts
 * again, in a loop. Server render shows the final value.
 */
export function CountUp({
  value,
  duration = 2000,
  hold = 2600,
  className,
}: {
  value: string;
  duration?: number | undefined;
  hold?: number | undefined;
  className?: string | undefined;
}) {
  const { target, prefix, suffix, decimals } = parseCount(value);
  const [n, setN] = useState(target);
  const ref = useRef<HTMLSpanElement | null>(null);
  const countable = isCountable(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || !countable) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let timer = 0;
    let visible = false;
    let running = false;

    const run = () => {
      running = true;
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setN(target * eased);
        if (p < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          timer = window.setTimeout(() => {
            running = false;
            if (visible) run();
          }, hold);
        }
      };
      setN(0);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible && !running) run();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [target, duration, hold, countable]);

  if (!countable) return <span className={cn("tabular-nums", className)}>{value}</span>;

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {n.toFixed(decimals)}
      {suffix}
    </span>
  );
}
