import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";

const TOP_TOKENS = [
  { text: "machine learning", serif: false },
  { text: "pytorch", serif: true },
  { text: "ai agents", serif: false },
  { text: "riyadh → san francisco", serif: true },
  { text: "z combinator", serif: false },
  { text: "crosscode", serif: true },
];

const BOTTOM_TOKENS = [
  { text: "build fast", serif: true },
  { text: "first principles", serif: false },
  { text: "startups", serif: true },
  { text: "formula 1", serif: false },
  { text: "deep learning", serif: true },
  { text: "open source", serif: false },
];

function RibbonRow({ tokens }: { tokens: typeof TOP_TOKENS }) {
  return (
    <div className="flex shrink-0 items-baseline gap-6 sm:gap-10 pr-6 sm:pr-10">
      {tokens.map((t, i) => (
        <span key={i} className="inline-flex items-baseline gap-6 sm:gap-10 whitespace-nowrap">
          <span
            className={
              t.serif
                ? "font-serif-display font-light italic tracking-[-0.015em]"
                : "font-sans-display font-semibold tracking-[-0.04em]"
            }
          >
            {t.text}
          </span>
          <span aria-hidden="true" className="text-[#0f0f0e]/28 font-sans-display font-light">
            /
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * Full-bleed opposing editorial typography ribbon whose drift speed, direction,
 * and subtle kinetic skew react directly to scroll velocity. Automatically pauses
 * offscreen and under `prefers-reduced-motion: reduce`.
 */
export function KineticRibbon() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const topTrackRef = useRef<HTMLDivElement>(null);
  const bottomTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const host = wrapRef.current;
    if (!host) return;

    let visible = false;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { rootMargin: "180px 0px" },
    );
    obs.observe(host);

    const wrapPct = gsap.utils.wrap(-50, 0);
    const clampSkew = gsap.utils.clamp(-5.5, 5.5);

    let posTop = 0;
    let posBottom = -25;
    let lastScrollY = window.scrollY || 0;
    let smoothVel = 0;
    let dir = 1;

    const tick = (_time: number, deltaTime: number) => {
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, deltaTime / 1000);
      const scrollY = window.scrollY || 0;
      const delta = scrollY - lastScrollY;
      lastScrollY = scrollY;

      if (Math.abs(delta) > 0.5) {
        dir = delta > 0 ? 1 : -1;
      }

      const rawVel = delta / Math.max(8, deltaTime);
      smoothVel += (rawVel - smoothVel) * Math.min(1, dt * 8);

      const baseSpeed = 1.65; // % of track per second
      const boost = Math.min(16, Math.abs(smoothVel) * 7.5);
      const step = (baseSpeed + boost) * dt * dir;

      posTop = wrapPct(posTop - step);
      posBottom = wrapPct(posBottom + step * 0.85);

      const skew = clampSkew(smoothVel * -2.2);

      if (topTrackRef.current) {
        topTrackRef.current.style.transform = `translate3d(${posTop.toFixed(3)}%, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
      if (bottomTrackRef.current) {
        bottomTrackRef.current.style.transform = `translate3d(${posBottom.toFixed(3)}%, 0, 0) skewX(${(-skew * 0.7).toFixed(2)}deg)`;
      }
    };

    gsap.ticker.add(tick);

    return () => {
      obs.disconnect();
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative z-10 overflow-hidden py-5 sm:py-9 select-none border-y border-[#0f0f0e]/12 bg-[#efece4]/45"
    >
      <div className="flex flex-col gap-1 sm:gap-2">
        <div
          ref={topTrackRef}
          className="flex w-max text-[clamp(2rem,5.4vw,4.6rem)] leading-[1.04] text-[#0f0f0e] will-change-transform"
        >
          <RibbonRow tokens={TOP_TOKENS} />
          <RibbonRow tokens={TOP_TOKENS} />
        </div>
        <div
          ref={bottomTrackRef}
          className="flex w-max text-[clamp(1.65rem,4.2vw,3.55rem)] leading-[1.08] text-[#0f0f0e]/42 will-change-transform"
        >
          <RibbonRow tokens={BOTTOM_TOKENS} />
          <RibbonRow tokens={BOTTOM_TOKENS} />
        </div>
      </div>
    </div>
  );
}
