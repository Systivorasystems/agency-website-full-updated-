import { useEffect, useState } from "react";
import { Megaphone, X } from "lucide-react";

const ROBOT_NAME = "Systi";
const DISMISS_KEY = "systi-bubble-dismissed";

type RobotButtonProps = { open: boolean; onClick: () => void };

export function RobotButton({ open, onClick }: RobotButtonProps) {
  const [showBubble, setShowBubble] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {}
    if (dismissed) return;
    const timer = setTimeout(() => setShowBubble(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const closeBubble = () => {
    setShowBubble(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  };

  const openFromBubble = () => {
    closeBubble();
    onClick();
  };

  const bubbleVisible = showBubble && !open;

  return (
    <>
      <style>{`
        @keyframes systi-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
        @keyframes systi-blink { 0%,92%,100% { transform: scaleY(1) } 96% { transform: scaleY(0.1) } }
        @keyframes systi-pop { from { opacity: 0; transform: translateY(8px) scale(0.95) } to { opacity: 1; transform: none } }
        @keyframes systi-wiggle { 0%,100% { transform: rotate(0) } 20% { transform: rotate(-14deg) } 40% { transform: rotate(10deg) } 60% { transform: rotate(-8deg) } 80% { transform: rotate(0) } }
        .systi-float { animation: systi-float 3s ease-in-out infinite; }
        .systi-eye { transform-box: fill-box; transform-origin: center; animation: systi-blink 4s infinite; }
        .systi-pop { animation: systi-pop 0.35s ease-out both; }
        .systi-wiggle { animation: systi-wiggle 2.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .systi-float, .systi-eye, .systi-pop, .systi-wiggle { animation: none; } }
      `}</style>

      {bubbleVisible && (
        <div className="systi-pop theme-dark fixed bottom-[5.5rem] right-3 z-[80] w-[15.5rem] sm:bottom-[7.5rem] sm:right-6 sm:w-64">
          <div className="relative rounded-2xl border border-teal-400/40 bg-[#0b1b2b] p-4 pr-9 text-white shadow-[0_10px_30px_rgba(20,184,166,0.3)]">
            <button
              type="button"
              onClick={closeBubble}
              aria-label="Close message"
              className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
            <button type="button" onClick={openFromBubble} className="flex w-full items-start gap-3 text-left">
              <span className="systi-wiggle grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-300 to-teal-600 text-[#06121f]">
                <Megaphone className="size-5" aria-hidden="true" />
              </span>
              <span className="block">
                <span className="block text-sm font-semibold">Hi! I'm {ROBOT_NAME}</span>
                <span className="mt-0.5 block text-xs text-slate-300">Need a website or app? Ask me anything.</span>
                <span className="mt-2 inline-block rounded-full bg-gradient-to-r from-teal-300 to-teal-500 px-3 py-1 text-xs font-semibold text-[#06121f]">
                  Any Question?
                </span>
              </span>
            </button>
            <span className="absolute -bottom-2 right-8 size-4 rotate-45 border-b border-r border-teal-400/40 bg-[#0b1b2b]" />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onClick}
        aria-label={open ? "Close AI chat" : "Open AI chat"}
        aria-expanded={open}
        className="theme-dark fixed bottom-3 right-3 z-[80] grid place-items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:right-6"
      >
        {open ? (
          <span className="grid size-14 place-items-center rounded-full bg-gradient-button text-primary-foreground shadow-glow">
            <X className="size-6" aria-hidden="true" />
          </span>
        ) : (
          <svg
            viewBox="0 0 80 92"
            className="systi-float w-14 drop-shadow-[0_6px_14px_rgba(20,184,166,0.45)] transition-transform hover:scale-105 sm:w-20"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="systiHead" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2dd4bf" />
                <stop offset="1" stopColor="#0f766e" />
              </linearGradient>
            </defs>
            <line x1="40" y1="4" x2="40" y2="14" stroke="#5eead4" strokeWidth="3" strokeLinecap="round" />
            <circle cx="40" cy="5" r="4" fill="#99f6e4" />
            <rect x="4" y="34" width="8" height="18" rx="4" fill="#0f766e" />
            <rect x="68" y="34" width="8" height="18" rx="4" fill="#0f766e" />
            <rect x="10" y="14" width="60" height="50" rx="18" fill="url(#systiHead)" />
            <rect x="18" y="24" width="44" height="30" rx="12" fill="#06121f" />
            <ellipse className="systi-eye" cx="32" cy="38" rx="5" ry="6" fill="#5eead4" />
            <ellipse className="systi-eye" cx="48" cy="38" rx="5" ry="6" fill="#5eead4" />
            <path d="M33 48 Q40 53 47 48" stroke="#5eead4" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <rect x="24" y="66" width="32" height="20" rx="9" fill="url(#systiHead)" />
            <circle cx="40" cy="76" r="3.5" fill="#99f6e4" />
          </svg>
        )}
      </button>
    </>
  );
}
