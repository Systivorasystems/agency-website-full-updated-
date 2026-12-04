import { useEffect, useRef, useState } from "react";

// Order of the background loop: video -> photo 1 -> photo 2 -> back to video.
const SLIDES = [
  { type: "video", src: "/videos/hero-bg.mp4", poster: "/videos/hero-poster.jpg" },
  { type: "image", src: "/videos/hero-slide-1.webp" },
  { type: "image", src: "/videos/hero-slide-2.webp" },
] as const;

// Each slide stays for 4 seconds (the video is cut at 4s, before it ends).
const SLIDE_MS = 4000;
// Photo slides start downloading this long after the page has loaded,
// so they do not compete with the poster/video for the first paint.
const EXTRA_SLIDES_DELAY_MS = 1500;
// Mobile focal point per slide (video, photo 1, photo 2); centred on desktop.
const SLIDE_POS = ["object-[100%_center] md:object-center", "object-[60%_center] md:object-center", "object-[85%_center] md:object-center"];

export function HeroVideo(_props: { className?: string; [key: string]: unknown }) {
  const [active, setActive] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [loadExtra, setLoadExtra] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Load the photo slides only after the page itself has finished loading.
  useEffect(() => {
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setLoadExtra(true), EXTRA_SLIDES_DELAY_MS);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [active, reduceMotion]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active === 0 && !reduceMotion) {
      v.currentTime = 0;
      void v.play().catch(() => {});
    } else {
      // Pause after the fade-out so the video does not freeze mid-fade.
      const t = window.setTimeout(() => v.pause(), 1000);
      return () => window.clearTimeout(t);
    }
  }, [active, reduceMotion]);

  const fade = (on: boolean, i: number) =>
    `absolute inset-0 h-full w-full object-cover ${SLIDE_POS[i]} transition-opacity duration-1000 ease-in-out ${
      on ? "opacity-100" : "opacity-0"
    }`;

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {SLIDES.map((s, i) =>
        s.type === "video" ? (
          <video
            key={s.src}
            ref={videoRef}
            className={fade(active === i, i)}
            src={s.src}
            poster={s.poster}
            muted
            playsInline
            preload="metadata"
            autoPlay={!reduceMotion}
          />
        ) : loadExtra ? (
          <img
            key={s.src}
            className={fade(active === i, i)}
            src={s.src}
            alt=""
            decoding="async"
          />
        ) : null,
      )}
      <div className="absolute inset-0 bg-[#050816]/45" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050816]/70 via-[#050816]/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050816] to-transparent" />
    </div>
  );
}

export default HeroVideo;
