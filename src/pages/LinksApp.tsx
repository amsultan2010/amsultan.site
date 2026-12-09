import { useEffect, useRef } from "react";
import { inject } from "@vercel/analytics";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Glass } from "glisse";
import { BgField } from "@/components/BgField";
import { ArrowUpRightIcon, CalendarIcon } from "@/components/Icons";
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
        maxTilt: 3.2,
        maxShift: 4,
        hoverScale: 1.016,
        pressScale: 0.97,
        omega: 24,
        zeta: 0.68,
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
        className="relative z-10 min-h-[100dvh] flex items-center justify-center px-4 py-6 sm:py-8 overflow-x-clip"
      >
        <div data-theme="dark" className="relative z-10 w-full max-w-[33rem]">
          {/* Smoked black Liquid Glass card wrapping portrait, name, caption, and all links */}
          <Glass
            variant="clear"
            style={
              {
                borderRadius: 32,
                padding: "clamp(1.4rem, 3.2vw, 2.2rem)",
                "--lg-glass-clear": "rgb(10 10 12 / 0.96)",
                "--lg-glass": "rgb(10 10 12 / 0.96)",
                "--lg-gain": 0.35,
                "--lg-blur": "1.5px",
                "--lg-saturate": 1.6,
                "--lg-glass-bend": 2.4,
                "--lg-glass-dispersion": 0.6,
                "--lg-rim-shine": 1,
                "--lg-edge": "rgb(255 255 255 / 0.22)",
                boxShadow: "0 28px 80px rgba(10, 10, 12, 0.42)",
              } as React.CSSProperties
            }
            className="w-full flex flex-col items-center gap-4 sm:gap-5 text-center"
          >
            <span
              data-links-enter
              className="inline-flex size-24 overflow-hidden rounded-[26%] border-2 border-white/85 bg-[#121215] shadow-[0.25rem_0.25rem_0_rgba(255,255,255,0.2)]"
            >
              <img
                src={HERO_DATA.portrait.src}
                alt={HERO_DATA.portrait.alt}
                width={HERO_DATA.portrait.width}
                height={HERO_DATA.portrait.height}
                className="size-full object-cover object-[center_22%]"
              />
            </span>

            <div data-links-enter className="flex flex-col gap-2">
              <h1 id="name" className="text-[2.65rem] sm:text-[3.15rem] leading-[0.98] text-white">
                <span className="font-sans-display font-semibold tracking-[-0.04em]">abdullah </span>
                <span className="font-serif-display font-light relative inline-block pb-[0.06em]">
                  sultan
                  <span className="sig-pen" aria-hidden="true" />
                </span>
              </h1>
              <p className="font-sans-display text-[1.06rem] sm:text-[1.16rem] font-medium text-[#efece4]/84">
                {HERO_DATA.location} · {HERO_DATA.tagline}
              </p>
            </div>

            <nav aria-label="links" data-glisse-refraction="off" className="w-full flex flex-col gap-2.5">
              {PUBLIC_LINKS.map((item) => (
                <div key={item.label} data-links-enter>
                  <a
                    data-link-spring
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className={`group flex items-center justify-between gap-3.5 rounded-full px-5 py-3 sm:px-6 sm:py-3.5 font-sans-display text-[1.08rem] sm:text-[1.15rem] outline-none transition-[background-color,border-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c] ${
                      item.primary
                        ? "bg-white text-[#0a0a0c] font-semibold hover:bg-[#efece4]"
                        : "bg-white/[0.1] hover:bg-white/[0.18] border border-white/16 text-white font-medium"
                    }`}
                  >
                    <span className="inline-flex items-center gap-3.5 min-w-0">
                      {"icon" in item && item.icon ? (
                        <img
                          src={item.icon}
                          alt=""
                          width={24}
                          height={24}
                          className="size-6 rounded-[6px] object-cover shrink-0"
                        />
                      ) : (
                        <span className="size-6 inline-flex items-center justify-center shrink-0">
                          <CalendarIcon />
                        </span>
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="size-4.5 inline-flex items-center justify-center opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRightIcon />
                    </span>
                  </a>
                </div>
              ))}
            </nav>
          </Glass>
        </div>
      </main>
    </>
  );
}
