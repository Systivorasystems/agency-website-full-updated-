import { Link } from "@tanstack/react-router";
import { img } from "@/lib/images";
import { cn } from "@/lib/utils";

/** Full Systivora Systems lockup. Always used on dark surfaces (header, footer, splash). */
export function Logo({
  className,
  imgClassName,
  onLight = false,
}: {
  className?: string | undefined;
  imgClassName?: string | undefined;
  /** Use the dark-text version on light surfaces (sign-in, admin). */
  onLight?: boolean | undefined;
  /** Kept for existing callers; the lockup already carries the brand name. */
  tagline?: boolean | undefined;
}) {
  return (
    <Link
      to="/"
      className={cn("group inline-flex items-center", className)}
      aria-label="Systivora Systems home"
    >
      <img
        src={onLight ? img.logoOnLight : img.logoOnDark}
        alt="Systivora Systems"
        width={1000}
        height={288}
        className={cn(
          "h-11 w-auto transition-transform duration-500 group-hover:scale-[1.03] md:h-12",
          imgClassName,
        )}
      />
    </Link>
  );
}
