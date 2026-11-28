import { LaptopFrame } from "./LaptopFrame";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock, ExternalLink } from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { Service } from "@/lib/site-data";
import { projectStatusLabel, workTypeLabel, type BlogPost, type Project } from "@/lib/content";
import { img } from "@/lib/images";
import { ToneIcon, toneStyle } from "./motion";

export function ServiceCard({
  service,
  index,
}: {
  service: Service;
  index?: number | undefined;
}) {
  const number = index === undefined ? null : String(index + 1).padStart(2, "0");
  return (
    <Link
      to="/services/$slug"
      params={{ slug: service.slug }}
      style={toneStyle(service.tone)}
      className="glass card-pop shine group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 sm:p-7"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-primary to-cyan transition-transform duration-500 group-hover:scale-x-100"
      />
      <span
        aria-hidden
        className="tone-wash absolute -right-10 -top-10 size-40 opacity-30 transition-opacity duration-500 group-hover:opacity-70"
      />
      {number && (
        <span
          aria-hidden
          className="absolute right-5 top-4 text-4xl font-bold text-foreground/10 transition-colors duration-300 group-hover:text-foreground/25"
        >
          {number}
        </span>
      )}
      <span
        className="icon-float relative w-fit"
        style={{ ["--d" as string]: `${(index ?? 0) * 350}ms` }}
      >
        <ToneIcon icon={service.icon} tone={service.tone} size="lg" />
      </span>
      <h3 className="relative mt-5 text-lg font-semibold leading-snug sm:text-xl">
        {service.title}
      </h3>
      <p className="relative mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {service.short}
      </p>
      <span className="relative mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-sm font-semibold text-cyan">
        <span>
          Learn More <span className="sr-only">about {service.title}</span>
        </span>
        <span className="grid size-8 place-items-center rounded-full bg-cyan/10 transition-colors duration-300 group-hover:bg-cyan group-hover:text-background">
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}

/** Small pill showing a project's status (and type of work when the owner has set it). */
export function ProjectStatusBadge({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  const label = [
    projectStatusLabel[project.status],
    project.workType ? workTypeLabel[project.workType] : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <span
      className={`inline-flex items-center rounded-full border border-primary/40 bg-background/80 px-2.5 py-1 text-xs font-semibold backdrop-blur ${className}`}
    >
      {label}
    </span>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      style={toneStyle(project.tone)}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 p-2.5 text-slate-900 shadow-[0_8px_24px_-14px_rgba(15,118,110,0.3)] transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400 hover:shadow-[0_18px_40px_-16px_rgba(20,184,166,0.45)] sm:p-3"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 z-10 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal-300 via-cyan-400 to-teal-600 transition-transform duration-500 group-hover:scale-x-100"
      />
      <div className="relative overflow-hidden rounded-xl bg-teal-100/70 px-6 pb-5 pt-9">
        <LaptopFrame
          src={project.image || img.projectEcommerce}
          alt={project.imageAlt}
          className="transition-transform duration-500 group-hover:-translate-y-1"
        />
        <ProjectStatusBadge project={project} className="absolute left-2 top-2" />
        {project.link && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-destructive px-2 py-0.5 text-[0.65rem] font-bold text-destructive-foreground shadow-lg">
            <span className="relative flex size-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-destructive-foreground/70" />
              <span className="relative size-1.5 rounded-full bg-destructive-foreground" />
            </span>
            Live
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-2 pb-1 pt-3">
        <div className="flex items-center gap-2.5">
          <ToneIcon icon={project.icon} tone={project.tone} size="sm" />
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 sm:text-base">
              <Link
                to="/portfolio/$slug"
                params={{ slug: project.slug }}
                className="after:absolute after:inset-0 focus-visible:outline-none"
              >
                {project.title}
              </Link>
            </h3>
            <p className="line-clamp-2 text-xs text-slate-600">{project.subtitle}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.map((t) => (
            <span
              key={t}
              className="rounded-md bg-teal-100 px-2 py-0.5 text-xs font-medium text-teal-800 transition-colors group-hover:bg-teal-200"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="relative z-10 mt-auto flex items-center justify-between gap-2 border-t border-teal-100 pt-3 [margin-top:max(1rem,auto)]">
          <Link
            to="/portfolio/$slug"
            params={{ slug: project.slug }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 transition-colors hover:text-teal-900"
          >
            View Details{" "}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
          <span className="flex items-center gap-3">
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code on GitHub`}
                className="text-slate-500 transition-colors hover:text-teal-700"
              >
                <SiGithub className="size-3.5" />
              </a>
            )}
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                Live Site <ExternalLink className="size-3.5" />
                <span className="sr-only">for {project.title} (opens in a new tab)</span>
              </a>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}
export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 text-slate-900 shadow-[0_8px_24px_-14px_rgba(15,118,110,0.3)] transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-400 hover:shadow-[0_18px_40px_-16px_rgba(20,184,166,0.45)]">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 z-10 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal-300 via-cyan-400 to-teal-600 transition-transform duration-500 group-hover:scale-x-100"
      />
      <div className="relative overflow-hidden">
        <img
          src={post.image ?? img.blogHero}
          alt={post.imageAlt}
          loading="lazy"
          className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          width={420}
          height={170}
        />
        <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-teal-400 to-teal-600 px-2.5 py-1 text-[0.65rem] font-bold text-white shadow">
          {post.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <CalendarDays className="size-3.5 text-teal-600" />
          <time dateTime={post.publishedAt ?? undefined}>{post.date}</time>
          <span aria-hidden>&middot;</span>
          <Clock className="size-3.5 text-teal-600" />
          {post.readTime}
        </p>
        <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-slate-900">
          <Link
            to="/blog/$slug"
            params={{ slug: post.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {post.excerpt}
        </p>
        <span
          aria-hidden
          className="mt-5 flex items-center justify-between border-t border-teal-100 pt-4 text-sm font-semibold text-teal-700"
        >
          Read more
          <span className="grid size-8 place-items-center rounded-full bg-teal-100 transition-colors duration-300 group-hover:bg-teal-500 group-hover:text-white">
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </span>
      </div>
    </article>
  );
}