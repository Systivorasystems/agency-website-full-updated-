import { FaLinkedinIn } from "react-icons/fa";
import { SiGithub } from "react-icons/si";
import { Kicker } from "@/components/site/primitives";
import { Reveal } from "@/components/site/motion";

type Member = {
  name: string;
  role: string;
  tag: string;
  photo: string;
  bio: string;
  github?: string;
  linkedin?: string;
};

const team: Member[] = [
  {
    name: "Alizah Fatima",
    role: "SEO Specialist",
    tag: "Organic Growth Expert",
    photo: "/images/team-alizah.webp",
    bio: "I specialize in search engine optimization, helping brands strengthen their digital presence, reach the right audience, and achieve measurable growth through effective SEO strategies.",
    github: "https://github.com/alizahfatima92",
    linkedin: "https://www.linkedin.com/in/alizahfatima92/",
  },
  //{
    //name: "Mubashir",
    //role: "Graphic Designer",
    //tag: "Creative Visual Designer",
    //photo: "/images/team-mubashir.webp",
    //bio: "I create visually compelling designs that bring brands to life through creativity, consistency, and modern aesthetics. Specializing in branding, social media creatives, and digital design to help businesses stand out and build a strong visual identity.",
  //},
  {
    name: "Faiq Qureshi",
    role: "Video Editing Specialist",
    tag: "Creative Video Editor",
    photo: "/images/team-faiq.webp",
    bio: "I transform raw footage into engaging, high-quality videos through creative storytelling, smooth transitions, cinematic effects, and professional editing. Focused on creating impactful content for social media, brands, and digital platforms that captures attention and keeps audiences engaged.",
    linkedin: "https://www.linkedin.com/in/faiq-qureshi/",
  },
];

const fade = "linear-gradient(to bottom, #000 78%, transparent)";

export function TeamSection() {
  return (
    <Reveal className="theme-dark relative overflow-hidden rounded-[2.5rem] border border-primary/30 bg-gradient-cta p-6 text-foreground shadow-glow md:p-10">
      <span
        aria-hidden
        className="absolute -left-20 -top-24 size-80 rounded-full bg-primary/20 blur-3xl"
      />
      <div className="relative">
        <Kicker>Our Team</Kicker>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          The Specialists <span className="text-gradient">Behind the Work</span>
        </h2>
      </div>
     <ul
  className={`relative mt-8 grid gap-6 sm:grid-cols-2 ${
    team.length >= 3 ? "lg:grid-cols-3" : "mx-auto max-w-4xl"
  }`}
>
        {team.map((m, i) => {
          const links = [
            m.github && { label: "GitHub", icon: SiGithub, href: m.github },
            m.linkedin && { label: "LinkedIn", icon: FaLinkedinIn, href: m.linkedin },
          ].filter(Boolean) as { label: string; icon: typeof SiGithub; href: string }[];
          return (
            <Reveal as="li" key={m.name} delay={i * 100}>
              <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-white/[0.04]">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(circle_at_50%_70%,rgb(46_230_211/30%),transparent_70%)]"
                  />
                  <img
                    src={m.photo}
                    alt={`${m.name}, ${m.role} at Systivora Systems`}
                    width={640}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top"
                    style={{ maskImage: fade, WebkitMaskImage: fade }}
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-sm font-semibold text-primary">{m.role}</span>
                  <h3 className="mt-1 text-2xl font-bold">{m.name}</h3>
                  <span className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
                    {m.tag}
                  </span>
                  <p className="mt-3 text-sm text-muted-foreground">{m.bio}</p>
                  {links.length > 0 && (
                    <div className="mt-5 flex gap-2">
                      {links.map((l) => (
                        <a
                          key={l.label}
                          href={l.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${m.name} on ${l.label}`}
                          className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground/80 transition-colors hover:border-primary hover:text-primary"
                        >
                          <l.icon className="size-4" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </ul>
    </Reveal>
  );
}
