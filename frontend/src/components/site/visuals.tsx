import type { ComponentType, ReactNode } from "react";
import {
  BarChart3,
  CheckCircle2,
  Cloud,
  Code2,
  FileText,
  MessageSquare,
  Rocket,
  Send,
  Settings,
} from "lucide-react";
import { img } from "@/lib/images";
import { cn } from "@/lib/utils";

/** Browser window showing a real project screenshot. */
export function BrowserMock({
  src,
  alt,
  label = "client-project.com",
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  label?: string | undefined;
  className?: string | undefined;
  priority?: boolean | undefined;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-white/10 bg-[#0b1c24] shadow-[0_30px_60px_-25px_rgb(0_0_0/75%)]",
        className,
      )}
    >
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-[#102a35] px-3 py-2">
        <span className="size-2 rounded-full bg-[#ff6b5e]" />
        <span className="size-2 rounded-full bg-[#ffc04d]" />
        <span className="size-2 rounded-full bg-[#4cd97b]" />
        <span className="ml-3 flex-1 truncate rounded bg-white/5 px-2 py-0.5 text-[0.6rem] text-white/45">
          {label}
        </span>
      </div>
      <img
        src={src}
        alt={alt}
        width={1280}
        height={720}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="aspect-[16/10] w-full object-cover object-top"
      />
    </div>
  );
}

/** Phone frame showing the left/top part of a project screenshot. */
export function PhoneMock({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string | undefined;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[1.6rem] border-[5px] border-[#102a35] bg-black shadow-[0_30px_50px_-20px_rgb(0_0_0/80%)]",
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        width={1280}
        height={720}
        loading="lazy"
        decoding="async"
        className="aspect-[9/17] w-full object-cover object-left-top"
      />
    </div>
  );
}

/** Home hero: a desktop site, a phone and a second site, all real client work. */
export function HomeVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl pb-6">
      <div className="absolute inset-6 rounded-full bg-primary/15 blur-3xl" />
      <BrowserMock
        src={img.projectEcommerce}
        alt="Karvaan handmade textiles online store designed by Systivora"
        label="karvaan.store"
        className="relative w-[90%]"
        priority
      />
      <BrowserMock
        src={img.projectFoodiehub}
        alt="FoodieHub food ordering website"
        label="foodiehub.app"
        className="absolute -bottom-4 right-0 hidden w-[44%] sm:block"
      />
      <BrowserMock
        src={img.projectBeautixs}
        alt="Beautixs skincare shop designed by Systivora"
        label="beautixs.shop"
        className="absolute -bottom-6 left-[-4%] hidden w-[42%] sm:block"
      />
    </div>
  );
}

/** Portfolio hero: three project sites fanned out. */
export function ProjectCollage() {
  const items = [
    {
      src: img.projectFitzone,
      alt: "FitZone gym website",
      label: "fitzone.fit",
      cls: "-rotate-3 translate-y-3",
    },
    {
      src: img.projectTravelgo,
      alt: "TravelGo travel booking website",
      label: "travelgo.app",
      cls: "z-10 scale-105",
    },
    {
      src: img.projectWoodcraft,
      alt: "Woodcraft CNC handicraft website",
      label: "woodcraft.pk",
      cls: "rotate-3 translate-y-3",
    },
  ];
  return (
    <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-3">
      {items.map((i) => (
        <BrowserMock
          key={i.label}
          src={i.src}
          alt={i.alt}
          label={i.label}
          className={cn(
            "relative transition-transform duration-500 hover:-translate-y-1 sm:hover:rotate-0",
            i.cls,
          )}
        />
      ))}
    </div>
  );
}

/** Products hero: the two in-house products as real pictures in frames. */
export function ProductsVisual() {
  return (
    <div className="relative mx-auto grid max-w-xl grid-cols-[0.8fr_1.2fr] gap-4">
      <figure className="overflow-hidden rounded-3xl border border-white/10 shadow-[0_30px_60px_-25px_rgb(0_0_0/75%)]">
        <img
          src={img.productSolar}
          alt="Solar monitoring product concept"
          width={1536}
          height={1024}
          className="aspect-[3/4] size-full object-cover"
        />
      </figure>
      <BrowserMock
        src={img.projectIcedTea}
        alt="Restaurant operations dashboard built by Systivora"
        label="dashboard"
        className="mt-10 self-center"
      />
    </div>
  );
}

/** Contact hero: how an enquiry is handled, step by step. */
export function ContactVisual() {
  const steps: { icon: ComponentType<{ className?: string }>; title: string; text: string }[] = [
    { icon: Send, title: "You send the details", text: "Tell us what you need and your timeline." },
    {
      icon: MessageSquare,
      title: "We reply with questions",
      text: "Usually within one working day.",
    },
    {
      icon: FileText,
      title: "You get a written proposal",
      text: "Scope, price and dates before any work.",
    },
  ];
  return (
    <ol className="mx-auto flex max-w-md flex-col gap-3">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4"
        >
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <s.icon className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-white">
              {i + 1}. {s.title}
            </span>
            <span className="text-xs text-white/60">{s.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Small row of facts under a centered hero. */
export function FactRow({ items }: { items: string[] }): ReactNode {
  return (
    <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/70">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-primary" /> {t}
        </li>
      ))}
    </ul>
  );
}

/** Small frosted square that floats around the hero visuals. */
function Chip({
  icon: Icon,
  className,
}: {
  icon: ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inline-flex size-12 items-center justify-center rounded-2xl border border-primary/40 bg-[#06242c]/80 text-primary shadow-[0_0_24px_-4px_rgb(46_230_211/55%)] backdrop-blur md:size-14",
        className,
      )}
    >
      <Icon className="size-6 md:size-7" />
    </span>
  );
}

/** Soft teal light curves behind the glowing visuals. */
function Swoosh() {
  return (
    <svg aria-hidden viewBox="0 0 560 420" fill="none" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="swoosh-g" x1="0" x2="1">
          <stop offset="0" stopColor="#2ee6d3" stopOpacity="0" />
          <stop offset="0.5" stopColor="#40ebd9" />
          <stop offset="1" stopColor="#2ee6d3" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse
        cx="280"
        cy="270"
        rx="262"
        ry="70"
        transform="rotate(-9 280 270)"
        stroke="url(#swoosh-g)"
        strokeWidth="2"
      />
      <ellipse
        cx="280"
        cy="280"
        rx="236"
        ry="52"
        transform="rotate(7 280 280)"
        stroke="url(#swoosh-g)"
        strokeWidth="1"
        opacity="0.6"
      />
    </svg>
  );
}

/** Services hero: a laptop showing the Systivora mark, surrounded by service icons. */
export function LaptopVisual() {
  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-xl">
      <div className="absolute inset-[12%] rounded-full bg-primary/25 blur-3xl" />
      <Swoosh />
      <div className="absolute left-1/2 top-[16%] w-[64%] -translate-x-1/2 [perspective:1400px]">
        <div
          className="relative aspect-[16/10] rounded-xl border-2 border-primary/60 bg-[linear-gradient(150deg,#08343d,#021219)] shadow-[0_0_50px_-8px_rgb(46_230_211/60%)]"
          style={{ transform: "rotateY(-16deg) rotateX(5deg)" }}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <img
              src={img.mark}
              alt=""
              width={512}
              height={446}
              className="h-[42%] w-auto drop-glow"
            />
            <span className="logo-type text-[0.7rem] text-white md:text-sm">
              SYSTIVORA <span className="text-primary">SYSTEMS</span>
            </span>
          </div>
        </div>
        <div
          className="-mt-px h-3 w-[106%] -translate-x-[3%] rounded-b-2xl bg-gradient-to-b from-[#8fc3c0] to-[#27474d] shadow-[0_18px_30px_-10px_rgb(0_0_0/70%)]"
          style={{ transform: "rotateY(-16deg) rotateX(5deg) translateX(-3%)" }}
        />
      </div>
      <Chip icon={Code2} className="left-[6%] top-[16%]" />
      <Chip icon={Rocket} className="left-[40%] top-[-2%]" />
      <Chip icon={BarChart3} className="right-[2%] top-[8%]" />
      <Chip icon={Settings} className="right-[6%] top-[52%]" />
    </div>
  );
}

const faces = [
  "[transform:translateZ(var(--half))]",
  "[transform:rotateY(90deg)_translateZ(var(--half))]",
  "[transform:rotateY(-90deg)_translateZ(var(--half))]",
  "[transform:rotateY(180deg)_translateZ(var(--half))]",
  "[transform:rotateX(90deg)_translateZ(var(--half))]",
  "[transform:rotateX(-90deg)_translateZ(var(--half))]",
];

/** Glass cube with the Systivora mark, standing on glowing platform rings. */
export function CubeVisual({ chips = false }: { chips?: boolean | undefined }) {
  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-xl">
      <div className="absolute inset-[14%] rounded-full bg-primary/20 blur-3xl" />
      <Swoosh />
      {/* platform rings */}
      <div className="absolute inset-x-[12%] bottom-[8%] h-[22%] rounded-[50%] border border-primary/40 bg-primary/5 shadow-[0_0_40px_-6px_rgb(46_230_211/45%)]" />
      <div className="absolute inset-x-[20%] bottom-[12%] h-[18%] rounded-[50%] border border-primary/60 bg-[#06242c]/80" />
      <div className="absolute inset-x-[30%] bottom-[15%] h-[13%] rounded-[50%] border border-primary/80 bg-primary/10 shadow-[0_0_30px_0_rgb(46_230_211/60%)]" />
      {/* cube */}
      <div className="absolute left-1/2 top-[8%] -translate-x-1/2 [perspective:1200px]">
        <div
          className="relative [--half:4.25rem] md:[--half:5.5rem]"
          style={{
            width: "calc(var(--half) * 2)",
            height: "calc(var(--half) * 2)",
            transformStyle: "preserve-3d",
            transform: "rotateX(-22deg) rotateY(-30deg)",
          }}
        >
          {faces.map((f, i) => (
            <div
              key={i}
              className={cn(
                "absolute inset-0 flex items-center justify-center border border-primary/70 bg-primary/[0.07] shadow-[inset_0_0_40px_rgb(46_230_211/25%)] backdrop-blur-[2px]",
                f,
              )}
            >
              {i === 0 && (
                <img src={img.mark} alt="" width={512} height={446} className="w-[62%] drop-glow" />
              )}
            </div>
          ))}
        </div>
      </div>
      {chips && (
        <>
          <Chip icon={Code2} className="left-[6%] top-[24%]" />
          <Chip icon={FileText} className="left-[2%] top-[56%]" />
          <Chip icon={Cloud} className="right-[6%] top-[14%]" />
          <Chip icon={BarChart3} className="right-[2%] top-[46%]" />
          <Chip icon={Settings} className="right-[16%] bottom-[14%]" />
        </>
      )}
    </div>
  );
}
