import { Link } from "@tanstack/react-router";
import { Globe, Mail, Phone } from "lucide-react";
import { Logo } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { toneStyle } from "./motion";
import { useServices, useSite } from "@/hooks/use-site";

export function SocialRow({ className }: { className?: string | undefined }) {
  const socials = useSite().socialLinks;
  return (
    <div className={`flex flex-wrap gap-2.5 ${className ?? ""}`}>
      {socials.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noreferrer"
          aria-label={s.label}
          style={toneStyle(s.tone)}
          className="glass tone-fill inline-flex size-10 items-center justify-center rounded-full text-foreground/80"
        >
          <s.icon className="size-4" />
        </a>
      ))}
    </div>
  );
}

const quick = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/services", label: "Services" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/products", label: "Products" },
  // { to: "/blog", label: "Blog" }, // hidden until articles are published
  { to: "/contact", label: "Contact" },
] as const;

export function SiteFooter() {
  const { company, whatsappHref, emailHref } = useSite();
  const services = useServices();
  return (
    <footer className="theme-dark mt-10 bg-[#02101a] text-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-[1.5fr_0.9fr_1.1fr_1.1fr_1.4fr]">
        <div>
          <Logo imgClassName="h-14 md:h-14" />
          <p className="mt-5 max-w-xs text-sm text-muted-foreground">
            Innovative Tech Solutions for a Better Tomorrow.
          </p>
          <SocialRow className="mt-6" />
        </div>
        <div>
          <h3 className="text-base font-semibold">Quick Links</h3>
          <ul className="mt-5 space-y-2.5 text-sm">
            {quick.map((q) => (
              <li key={q.to}>
                <Link
                  to={q.to}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {q.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-base font-semibold">Our Services</h3>
          <ul className="mt-5 space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link
                  to="/services/$slug"
                  params={{ slug: s.slug }}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-base font-semibold">Contact</h3>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            <li>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 transition-colors hover:text-primary"
              >
                <Phone className="size-4 shrink-0 text-primary" />
                {company.phone}
              </a>
            </li>
            <li>
              <a
                href={emailHref}
                className="flex items-center gap-2.5 break-all transition-colors hover:text-primary"
              >
                <Mail className="size-4 shrink-0 text-primary" />
                {company.email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Globe className="size-4 shrink-0 text-primary" />
              {company.reach}
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-base font-semibold">Newsletter</h3>
          <p className="mt-5 text-sm text-muted-foreground">
            Subscribe to our newsletter for the latest updates and tech insights.
          </p>
          <NewsletterForm stacked className="mt-5" />
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-muted-foreground md:flex-row md:px-8">
          <p>&copy; {new Date().getFullYear()} Systivora Systems. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="transition-colors hover:text-primary">
              Terms and Conditions
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-primary">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
