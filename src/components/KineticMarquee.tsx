import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function KineticMarquee({
  words,
  direction = "left",
  className = "",
  wordClassName = "",
  speed = 22,
}: {
  words: string[];
  direction?: "left" | "right";
  className?: string;
  wordClassName?: string;
  speed?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const track = trackRef.current;
        if (!track) return;
        const fromX = direction === "left" ? 0 : -speed;
        const toX = direction === "left" ? -speed : 0;

        gsap.fromTo(
          track,
          { xPercent: fromX },
          {
            xPercent: toX,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: wrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: wrapRef, dependencies: [direction, speed] },
  );

  const repeated = [...words, ...words];

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`overflow-hidden pointer-events-none select-none ${className}`}
      style={{ contain: "layout paint", contentVisibility: "auto" }}
    >
      <div ref={trackRef} className="kinetic-marquee-strip items-baseline gap-10">
        {repeated.map((w, idx) => (
          <span
            key={`${w}-${idx}`}
            className={`${idx % 2 === 0 ? "kinetic-word-giant" : "kinetic-word-serif"} ${wordClassName}`}
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
}
