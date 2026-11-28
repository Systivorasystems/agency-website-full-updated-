import { cn } from "@/lib/utils";

/** A project screenshot shown on a laptop screen, drawn in CSS so any image works. */
export function LaptopFrame({
  src,
  alt,
  className,
  loading = "lazy",
}: {
  src: string;
  alt: string;
  className?: string | undefined;
  loading?: "lazy" | "eager" | undefined;
}) {
  return (
    <div className={cn("mx-auto w-full", className)}>
      <div className="rounded-t-[0.9rem] border border-[#1b3a44] bg-[#0b222b] p-[3.5%] pb-[2.5%] shadow-[0_18px_30px_-18px_rgb(3_18_26/55%)]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[0.35rem] bg-[#0b222b]">
          <img
            src={src}
            alt={alt}
            loading={loading}
            width={800}
            height={500}
            className="absolute inset-0 size-full object-cover object-top"
          />
        </div>
      </div>
      <div className="relative mx-auto h-2.5 w-[112%] -translate-x-[5.4%] rounded-b-2xl bg-gradient-to-b from-[#cfdcd9] to-[#a9bbb7] shadow-[0_6px_10px_-6px_rgb(3_18_26/45%)]">
        <span className="absolute left-1/2 top-0 h-1 w-[16%] -translate-x-1/2 rounded-b-md bg-[#8fa3a0]" />
      </div>
    </div>
  );
}
