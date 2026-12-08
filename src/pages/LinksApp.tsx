import { useEffect, useRef } from "react";
import { inject } from "@vercel/analytics";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Glass } from "glisse";
import { BgField } from "@/components/BgField";
import { ArrowUpRightIcon, CalendarIcon } from "@/components/Icons";
import { KineticMarquee } from "@/components/KineticMarquee";
import { LiquidCursor } from "@/components/LiquidCursor";
import { HERO_DATA, PUBLIC_LINKS } from "@/data/portfolio";
import { attachSpringTilt } from "@/lib/springs";

gsap.registerPlugin(useGSAP);

export function LinksApp() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const pills = [...root.querySelectorAll<HTMLElement>("[data-link-spring]")];
    const cleanups = pills.map((el) =>
      attachSpringTilt(el, {
        maxTilt: 3.5,
        maxShift: 5,
        hoverScale: 1.018,
        pressScale: 0.965,
        omega: 24,
        zeta: 0.66,
      }),
    );
    return () => cleanups.forEach((fn) => fn());
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-links-enter]", {
          y: 16,
          opacity: 0,
          duration: 0.5,
          stagger: 0.045,
          ease: "power3.out",
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <>
      <a className="skip-link" href="#content">
        skip to content
      </a>
      <BgField />
      <LiquidCursor />

      <main
        ref={rootRef}
        id="content"
        data-theme="light"
        className="relative z-10 min-h-[100dvh] flex items-center justify-center px-4 py-14 overflow-hidden"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-[0.10] text-[#0f0f0e]"
        >
          <KineticMarquee words={["abdullah sultan", "links", "riyadh", "ml/rl"]} direction="left" speed={14} />
        </div>

        <div className="relative z-10 w-full max-w-[28rem] flex flex-col items-center gap-6 text-center">
          <span
            data-links-enter
            className="inline-flex size-24 overflow-hidden rounded-[26%] border-2 border-[#0f0f0e] shadow-[0.25rem_0.25rem_0_#0f0f0e]"
          >
            <img
              src={HERO_DATA.portrait.src}
              alt={HERO_DATA.portrait.alt}
              width={HERO_DATA.portrait.width}
              height={HERO_DATA.portrait.height}
              className="size-full object-cover object-[center_22%]"
            />
          </span>

          <div data-links-enter className="flex flex-col gap-1">
            <h1 id="name" className="text-[2.5rem] leading-[0.98] text-[#0f0f0e]">
              <span className="font-sans-display font-semibold tracking-[-0.04em]">abdullah </span>
              <span className="font-serif-display font-light relative inline-block pb-[0.06em]">
                sultan
                <span className="sig-pen" aria-hidden="true" />
              </span>
            </h1>
            <p className="font-serif-body text-[0.96rem] text-[#444340]">
              riyadh, saudi arabia · 11th grade future ml engineer
            </p>
          </div>

          <nav aria-label="links" className="w-full flex flex-col gap-3">
            {PUBLIC_LINKS.map((item) => (
              <div key={item.label} data-links-enter>
                <a
                  data-link-spring
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="block group outline-none rounded-full focus-visible:ring-2 focus-visible:ring-[#0f0f0e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efece4]"
                >
                  <Glass
                    variant="clear"
                    interactive
                    style={
                      {
                        borderRadius: 999,
                        padding: "13px 20px",
                        color: "#0f0f0e",
                        "--lg-glass-clear": item.primary ? "rgb(255 255 255 / 0.16)" : "rgb(255 255 255 / 0.10)",
                        "--lg-glass": item.primary ? "rgb(255 255 255 / 0.16)" : "rgb(255 255 255 / 0.10)",
                        "--lg-blur": "1.5px",
                        "--lg-saturate": 1.85,
                        "--lg-glass-bend": 1.75,
                        "--lg-glass-dispersion": 0.45,
                        "--lg-rim-shine": 1,
                      } as React.CSSProperties
                    }
                    className={`flex items-center justify-between gap-3 font-sans-display text-[1.02rem] ${item.primary ? "font-semibold" : "font-medium"}`}
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      {"icon" in item && item.icon ? (
                        <img
                          src={item.icon}
                          alt=""
                          width={22}
                          height={22}
                          className="size-5 rounded-[5px] object-cover shrink-0"
                        />
                      ) : (
                        <span className="size-5 inline-flex items-center justify-center shrink-0">
                          <CalendarIcon />
                        </span>
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="size-4 inline-flex items-center justify-center opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRightIcon />
                    </span>
                  </Glass>
                </a>
              </div>
            ))}
          </nav>
        </div>
      </main>
    </>
  );
}
