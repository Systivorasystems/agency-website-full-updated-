import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { Service } from "@/lib/site-data";
import { ToneIcon, toneStyle } from "./motion";

export function ServiceSpotlightCard({ service, index }: { service: Service; index: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  void index;

  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    const rx = ((y / r.height) * 2 - 1) * -5;
    const ry = ((x / r.width) * 2 - 1) * 5;
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
  };

  const onLeave = () => {
    const el = ref.current;
    if (el) el.style.transform = "";
  };

  return (
    <Link
      ref={ref}
      to="/services/$slug"
      params={{ slug: service.slug }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={toneStyle(service.tone)}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 p-6 text-slate-900 shadow-[0_8px_24px_-12px_rgba(15,118,110,0.25)] transition-[transform,border-color,box-shadow] duration-200 hover:border-teal-400 hover:shadow-[0_20px_44px_-16px_rgba(20,184,166,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-7"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--mx, 50%) var(--my, 0%), rgba(45,212,191,0.28), transparent 70%)",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal-300 via-cyan-400 to-teal-600 transition-transform duration-500 group-hover:scale-x-100"
      />
      <span className="relative w-fit rounded-2xl bg-white p-1 shadow-sm ring-1 ring-teal-200">
        <ToneIcon icon={service.icon} tone={service.tone} size="lg" />
      </span>
      <h3 className="relative mt-5 text-lg font-bold leading-snug text-slate-900">{service.title}</h3>
      <p className="relative mt-2 flex-1 text-sm leading-relaxed text-slate-600">{service.short}</p>
      <span className="relative mt-5 flex items-center justify-between border-t border-teal-100 pt-4 text-sm font-semibold text-teal-700">
        <span>
          Learn more <span className="sr-only">about {service.title}</span>
        </span>
        <span className="grid size-9 place-items-center rounded-full bg-teal-100 transition-colors duration-300 group-hover:bg-teal-500 group-hover:text-white">
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}
