import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "./Logo";
import { useServices } from "@/hooks/use-site";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/services", label: "Services" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/products", label: "Products" },
  // { to: "/blog", label: "Blog" }, // hidden until articles are published
  { to: "/contact", label: "Contact" },
] as const;

const linkClass =
  "relative px-2.5 py-2 text-[0.78rem] font-semibold uppercase tracking-[0.09em] text-foreground/80 transition-colors hover:text-primary after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform hover:after:scale-x-100";
const activeClass = "!text-primary after:!scale-x-100";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const services = useServices();
  return (
    <header className="theme-dark sticky top-0 z-50 border-b border-border bg-[#03121a]/95 text-foreground backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {links.map((l) =>
            l.to === "/services" ? (
              <div key={l.to} className="group relative">
                <Link to={l.to} className={linkClass} activeProps={{ className: activeClass }}>
                  <span className="inline-flex items-center gap-1">
                    {l.label}{" "}
                    <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
                  </span>
                </Link>
                <div className="invisible absolute left-1/2 top-full w-64 -translate-x-1/2 pt-3 opacity-0 transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="glass rounded-2xl bg-popover p-2 shadow-glow">
                    {services.map((sv) => (
                      <Link
                        key={sv.slug}
                        to="/services/$slug"
                        params={{ slug: sv.slug }}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-primary/15 hover:text-foreground focus-visible:bg-primary/15"
                      >
                        <sv.icon className="size-4 text-cyan" />
                        {sv.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={l.to}
                to={l.to}
                className={linkClass}
                activeProps={{ className: activeClass }}
                activeOptions={{ exact: l.to === "/" }}
              >
                {l.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="hero"
            size="lg"
            className="hidden rounded-full px-5 sm:inline-flex"
          >
            <Link to="/contact" data-track="quote">
              Get a Quote <ArrowRight />
            </Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="glass" size="icon" className="xl:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="theme-dark w-80 border-border bg-background text-foreground"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="mt-8 flex flex-col gap-1">
                {links.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 text-base font-medium text-muted-foreground hover:bg-primary/15 hover:text-foreground"
                    activeProps={{ className: "bg-primary/15 text-foreground" }}
                    activeOptions={{ exact: l.to === "/" }}
                  >
                    {l.label}
                  </Link>
                ))}
                <Button asChild variant="hero" size="xl" className="mt-4">
                  <Link to="/contact" data-track="quote" onClick={() => setOpen(false)}>
                    Get a Quote <ArrowRight />
                  </Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
