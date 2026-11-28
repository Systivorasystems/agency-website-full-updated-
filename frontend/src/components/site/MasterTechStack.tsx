import type { ComponentType, CSSProperties } from "react";
import {
  Code2,
  Clapperboard,
  LayoutTemplate,
  MonitorSmartphone,
  PenTool,
  Search,
  Server,
  ShoppingCart,
} from "lucide-react";
import { SiWordpress } from "react-icons/si";
import { masterStack, type Tech } from "@/lib/tech";
import { Reveal, ToneIcon, toneStyle } from "./motion";

const serviceIcon: Record<string, ComponentType<{ className?: string }>> = {
  "Web Development": Code2,
  "Software Development": MonitorSmartphone,
  "E-Commerce Solutions": ShoppingCart,
  "WordPress Development": SiWordpress,
  "UI/UX Design": LayoutTemplate,
  "Graphic Design": PenTool,
  "Video Editing": Clapperboard,
  "SEO Optimization": Search,
  "Website Maintenance & Cloud": Server,
};

function brand(t: Tech): CSSProperties {
  return { "--tone": t.color } as CSSProperties;
}

/** The core tools behind each service: a short, honest list rather than a logo wall. */
export function MasterTechStack() {
  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {masterStack.map((g, gi) => {
          const Icon = serviceIcon[g.service] ?? Code2;
          return (
            <Reveal as="li" key={g.service} delay={(gi % 3) * 90}>
              <article
                style={toneStyle(g.tone)}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 p-5 text-slate-900 shadow-[0_8px_24px_-14px_rgba(15,118,110,0.3)] transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400 hover:shadow-[0_18px_40px_-16px_rgba(20,184,166,0.45)]"
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal-300 via-cyan-400 to-teal-600 transition-transform duration-500 group-hover:scale-x-100" /><div className="relative flex items-center gap-3">
                  <ToneIcon icon={Icon} tone={g.tone} />
                  <div>
                    <h3 className="font-bold leading-tight text-slate-900">{g.service}</h3>
                    <p className="text-xs text-slate-500">Core tools</p>
                  </div>
                </div>
                <ul className="relative mt-4 flex flex-wrap gap-2">
                  {g.items.map((t) => (
                    <li key={t.name}>
                      <span
                        style={brand(t)}
                        className="group/chip inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white text-slate-800 px-2.5 py-1.5 text-xs font-medium transition-all duration-300 hover:-translate-y-1 hover:border-[color:var(--tone)] hover:bg-teal-50 hover:shadow-[0_8px_20px_-8px_var(--tone)]"
                      >
                        <t.icon
                          className="size-4 transition-transform duration-500 group-hover/chip:rotate-[360deg] group-hover/chip:scale-125"
                          style={{ color: t.color }}
                        />
                        {t.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </ul>
    </div>
  );
}
