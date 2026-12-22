import { useEffect, useRef } from "react";
import { inject } from "@vercel/analytics";
import { ArrowUpRightIcon, CalendarIcon } from "@/components/Icons";
import { LiquidCursor } from "@/components/LiquidCursor";
import { SpaceTunnel3D } from "@/components/SpaceTunnel3D";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { HERO_DATA, PUBLIC_LINKS } from "@/data/portfolio";
import { gsap, useGSAP } from "@/lib/motion";
import { attachSpringTilt } from "@/lib/springs";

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
        maxTilt: 4,
        maxShift: 5,
        hoverScale: 1.02,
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
          y: 18,
          rotateX: -18,
          opacity: 0,
          duration: 0.56,
          stagger: 0.045,
          ease: "editorial",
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
      <SpaceTunnel3D initialTheme="light" />
      <LiquidCursor />

      <main
        ref={rootRef}
        id="content"
        data-theme="light"
        className="relative starlight-chapter min-h-[100dvh] flex items-center justify-center px-4 py-8 overflow-x-clip"
      >
        <div className="stage-3d relative z-10 w-full max-w-[33rem]">
          <Tilt3DCard options={{ maxTilt: 3.5, maxShift: 4, hoverScale: 1.005 }}>
            <section
              data-theme="dark"
              className="surface-dark rounded-[30px] p-6 sm:p-9 w-full flex flex-col items-center gap-5 text-center"
            >
              <span
                data-links-enter
                className="inline-flex size-24 overflow-hidden rounded-[26%] border border-white/60 bg-[#121215] shadow-[0.25rem_0.25rem_0_rgba(239,236,228,0.22)]"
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
                <h1 id="name" className="text-[2.45rem] sm:text-[3.1rem] leading-[0.98] text-[#efece4]">
                  <span className="font-sans-display font-semibold tracking-[-0.04em]">abdullah </span>
                  <span className="font-serif-display font-light relative inline-block pb-[0.06em]">
                    sultan
                    <span className="sig-pen" aria-hidden="true" />
                  </span>
                </h1>
                <p className="font-sans-display type-body font-medium text-[#b8b4aa]">
                  {HERO_DATA.location} / {HERO_DATA.tagline}
                </p>
              </div>

              <nav aria-label="links" className="w-full flex flex-col gap-2.5">
                {PUBLIC_LINKS.map((item) => (
                  <div key={item.label} data-links-enter>
                    <a
                      data-link-spring
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className={`group flex items-center justify-between gap-3.5 rounded-full px-5 py-3.5 sm:px-6 font-sans-display type-body outline-none transition-[background-color,border-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#131318] ${
                        item.primary
                          ? "bg-[#efece4] text-[#0a0a0c] font-semibold hover:bg-white"
                          : "bg-[#1c1c23] hover:bg-[#262630] border border-white/14 text-[#efece4] font-medium"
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
                      <span className="size-4.5 inline-flex items-center justify-center opacity-80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        <ArrowUpRightIcon />
                      </span>
                    </a>
                  </div>
                ))}
              </nav>
            </section>
          </Tilt3DCard>
        </div>
      </main>
    </>
  );
}
