import { useEffect, useRef } from "react";
import { inject } from "@vercel/analytics";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Button, Glass } from "glisse";
import { BgField } from "@/components/BgField";
import { ArrowUpRightIcon, CalendarIcon } from "@/components/Icons";
import { KineticMarquee } from "@/components/KineticMarquee";
import { HERO_DATA, PUBLIC_LINKS } from "@/data/portfolio";

gsap.registerPlugin(useGSAP);

export function LinksApp() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-links-enter]", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.05,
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

      <main
        ref={rootRef}
        id="content"
        data-theme="light"
        className="relative z-10 min-h-[100dvh] flex items-center justify-center px-4 py-12 overflow-hidden"
      >
        <div
          data-glisse-backdrop=""
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-[0.07] text-[#0f0f0e]"
        >
          <KineticMarquee words={["abdullah sultan", "links", "riyadh", "1590 sat", "ml/rl"]} direction="left" speed={14} />
        </div>

        <Glass
          variant="regular"
          style={{ borderRadius: 32, padding: "clamp(1.75rem, 4vw, 2.75rem)", width: "min(29rem, 100%)" }}
          className="relative z-10 flex flex-col items-center gap-6 text-center"
        >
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
            <h1 id="name" className="text-[2.45rem] leading-[0.98] text-[#0f0f0e]">
              <span className="font-sans-display font-semibold tracking-[-0.04em]">abdullah </span>
              <span className="font-serif-display font-light relative inline-block pb-[0.06em]">
                sultan
                <span className="sig-pen" aria-hidden="true" />
              </span>
            </h1>
            <p className="font-serif-body text-[0.95rem] text-[#444340]">
              riyadh, saudi arabia · 11th grade future ml engineer
            </p>
          </div>

          <nav aria-label="links" className="w-full flex flex-col gap-3">
            {PUBLIC_LINKS.map((item) => (
              <div key={item.label} data-links-enter>
                <Button
                  variant={item.primary ? "filled" : "glass"}
                  size="lg"
                  tint={item.primary ? "#0f0f0e" : undefined}
                  icon={item.kind === "calendar" ? <CalendarIcon /> : <ArrowUpRightIcon />}
                  onClick={() => {
                    if (item.external) window.open(item.href, "_blank", "noopener,noreferrer");
                    else window.location.href = item.href;
                  }}
                  style={{ width: "100%", justifyContent: "space-between" }}
                  className="font-sans-display"
                >
                  <span className="inline-flex items-center gap-2.5">
                    {"icon" in item && item.icon && (
                      <img
                        src={item.icon}
                        alt=""
                        width={20}
                        height={20}
                        className="size-5 rounded-[5px] object-cover"
                      />
                    )}
                    {item.label}
                  </span>
                </Button>
              </div>
            ))}
          </nav>
        </Glass>
      </main>
    </>
  );
}
