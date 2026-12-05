import { pageHead } from "@/lib/seo";
import { useState, type ComponentType } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Code2, Globe, LayoutGrid, Palette, Rocket, ShoppingCart, Smile } from "lucide-react";
import { SiWordpress } from "react-icons/si";
import { AmbientGlow } from "@/components/site/primitives";
import { CtaBanner, HeroButton, PageHero, WhatsAppLink, type Stat } from "@/components/site/blocks";
import { ProjectCard } from "@/components/site/cards";
import { Reveal } from "@/components/site/motion";
import { projectsQuery, type Project } from "@/lib/content";
import { useStats } from "@/hooks/use-stats";
import { useProjects } from "@/hooks/use-projects";
import { img } from "@/lib/images";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    ...pageHead(
      "/portfolio",
      "Web Development & Design Portfolio | Systivora Systems",
      "Explore Systivora Systems projects: web apps, e-commerce stores, dashboards and websites, with project status, technology and available case studies.",
    ),
    links: [
      ...pageHead(
        "/portfolio",
        "Web Development & Design Portfolio | Systivora Systems",
        "Explore Systivora Systems projects: web apps, e-commerce stores, dashboards and websites, with project status, technology and available case studies.",
      ).links,
      { rel: "preload", as: "image", href: img.portfolioHero, fetchPriority: "high" },
    ],
  }),
  loader: async ({ context }) => {
    // Plain rows only (icons are added in the browser), so they can be sent with the page.
    return { rows: await context.queryClient.ensureQueryData(projectsQuery).catch(() => null) };
  },
  component: Portfolio,
});

type Filter = "All Projects" | "Web Development" | "WordPress" | "E-Commerce" | "UI/UX Design";
const filters: { label: Filter; icon: ComponentType<{ className?: string }> }[] = [
  { label: "All Projects", icon: LayoutGrid },
  { label: "Web Development", icon: Code2 },
  { label: "WordPress", icon: SiWordpress },
  { label: "E-Commerce", icon: ShoppingCart },
  { label: "UI/UX Design", icon: Palette },
];

// Each project lands in exactly one tab, driven by its backend category.
const matches = (p: Project, f: Filter) =>
  f === "All Projects" ||
  (f === "Web Development" && p.kind === "web_development") ||
  (f === "WordPress" && (p.kind === "wordpress" || p.tags.includes("WordPress"))) ||
  (f === "E-Commerce" && p.kind === "ecommerce") ||
  (f === "UI/UX Design" && p.kind === "ui_ux_design");

function Portfolio() {
  const stats = useStats();
  const heroStats: Stat[] = [
    { value: stats.projects, label: "Projects Completed", icon: Rocket, tone: "violet" },
    { value: stats.clients, label: "Happy Clients", icon: Smile, tone: "magenta" },
    { value: "100%", label: "Delivered Online", icon: Globe, tone: "cyan" },
  ];
  const [active, setActive] = useState<Filter>("All Projects");
  const { projects, isLoading, isError } = useProjects(Route.useLoaderData().rows);
  const shown = projects.filter((p) => matches(p, active));

  return (
    <div className="relative">
      <AmbientGlow />
      <PageHero
        crumb="Portfolio"
        eyebrow="Our Portfolio"
        title={
          <>
            Our Creative <span className="text-gradient">Projects</span>
            <span className="mt-1 block text-3xl md:text-4xl">Turning Ideas Into Reality</span>
          </>
        }
        text="Websites, online stores, dashboards and web apps we've designed and built. Open any project for details, technology and live links where available."
        variant="centered"
        visual={<div className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border border-teal-400/40 shadow-[0_24px_60px_-20px_rgba(45,212,191,0.55)]"><img src="/images/portfolio-hero.webp" alt="Systivora Systems laptop, website, mobile app and analytics dashboard mockups" width={1600} height={900} loading="eager" className="aspect-[16/9] w-full object-cover" /></div>}
      >
        <HeroButton to="/contact">Start a Project</HeroButton>
        <WhatsAppLink />
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 pb-6 md:px-8">
        <Reveal className="flex justify-center">
          <div
            className="glass flex flex-wrap justify-center gap-1 rounded-full p-1.5"
            role="group"
            aria-label="Filter projects by type"
          >
            {filters.map((f) => {
              const count = projects.filter((p) => matches(p, f.label)).length;
              const on = active === f.label;
              if (projects.length > 0 && f.label !== "All Projects" && count === 0) return null;
              return (
                <button
                  key={f.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(f.label)}
                  className={cn(
                    "group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300",
                    on
                      ? "bg-gradient-button text-primary-foreground shadow-button"
                      : "text-muted-foreground hover:bg-primary/15 hover:text-foreground",
                  )}
                >
                  <f.icon className="size-4 transition-transform group-hover:scale-110" />
                  {f.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-[0.65rem]",
                      on ? "bg-background/25" : "bg-primary/20",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <p className="sr-only" aria-live="polite">
          {shown.length} projects shown
        </p>
        {isLoading ? (
          <ul
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            aria-busy="true"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <li key={i} className="glass h-72 animate-pulse rounded-2xl" />
            ))}
          </ul>
        ) : isError ? (
          <p className="glass mt-10 rounded-2xl p-10 text-center text-muted-foreground">
            Projects couldn't be loaded right now. Please refresh the page.
          </p>
        ) : shown.length === 0 ? (
          <div className="glass mt-10 rounded-2xl p-10 text-center">
            <p className="text-muted-foreground">
              No {active === "All Projects" ? "" : `${active} `}projects to show yet.
            </p>
            {active !== "All Projects" && (
              <button
                type="button"
                onClick={() => setActive("All Projects")}
                className="mt-3 text-sm font-semibold text-cyan hover:underline"
              >
                Show all projects
              </button>
            )}
          </div>
        ) : (
          <ul
            key={active}
            className={cn(
              "mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
              shown.length % 4 !== 1 && shown.length % 3 !== 1 && "xl:grid-cols-4",
            )}
          >
            {shown.map((p, i) => (
              <li
                key={p.slug}
                className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-500"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <CtaBanner
        image={img.collabLaptop}
        eyebrow="Let's Collaborate"
        title={
          <>
            Have a <span className="text-gradient">Project</span> in Mind?
          </>
        }
        text="Let's turn your ideas into reality with Systivora Systems, wherever you are."
        primary="Contact Us"
      />
    </div>
  );
}
