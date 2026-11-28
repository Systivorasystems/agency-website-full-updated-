import { useEffect, useState } from "react";
import { img } from "@/lib/images";

/**
 * Opening logo animation shown on every full page load. It is rendered on the
 * server too, so it covers the page from the very first paint, and hides itself
 * with CSS even if scripts are slow; React then removes it from the page.
 */
export function SplashScreen() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(
      () => {
        setDone(true);
        document.documentElement.classList.remove("intro-pending");
      },
      reduced ? 0 : 650,
    );
    return () => window.clearTimeout(t);
  }, []);

  if (done) return null;

  return (
    <div className="splash theme-dark" aria-hidden="true">
      <div className="relative flex flex-col items-center">
        <div className="relative flex size-56 items-center justify-center md:size-64">
          <span className="absolute inset-6 rounded-full bg-primary/30 blur-3xl pulse-glow" />
          <span className="splash-ring inset-0" />
          <span className="splash-ring r2 inset-5" />
          <img
            src={img.mark}
            alt=""
            width={512}
            height={446}
            className="splash-mark relative w-32 md:w-40"
          />
        </div>
        <p
          className="logo-type splash-word mt-4 text-4xl md:text-5xl"
          style={{ animationDelay: "0.9s" }}
        >
          Systivora <span className="text-gradient-logo">Systems</span>
        </p>
        <div className="mt-3 flex items-center gap-3">
          <span className="splash-line h-px w-10 origin-right bg-gradient-brand" />
          <span
            className="splash-word text-[0.65rem] font-semibold uppercase tracking-[0.4em] text-muted-foreground"
            style={{ animationDelay: "1.3s" }}
          >
            Innovative Tech Solutions
          </span>
          <span className="splash-line h-px w-10 origin-left bg-gradient-brand" />
        </div>
        <div className="splash-bar mt-8 h-1 w-48 overflow-hidden rounded-full bg-muted">
          <span className="bg-gradient-brand" />
        </div>
      </div>
    </div>
  );
}
