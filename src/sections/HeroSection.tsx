import { useEffect, useRef } from "react";
import { Glass } from "glisse";
import { ArrowDownIcon, PinIcon } from "@/components/Icons";
import { HERO_DATA } from "@/data/portfolio";
import { gsap, SplitText, useGSAP } from "@/lib/motion";
import { attachSpringTilt } from "@/lib/springs";

export function HeroSection({
  onScrollToStory,
}: {
  onScrollToStory: () => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitTiltRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!portraitTiltRef.current) return;
    return attachSpringTilt(portraitTiltRef.current, {
      maxTilt: 9,
      maxShift: 7,
      hoverScale: 1.06,
      pressScale: 0.92,
      omega: 24,
      zeta: 0.6,
    });
  }, []);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          ok: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 768px)",
        },
        (context) => {
          const { ok, desktop } = context.conditions ?? {};
          if (!ok) return;

          const nameTargets = root.querySelectorAll<HTMLElement>("[data-hero-split]");
          const splits: SplitText[] = [];
          const chars: Element[] = [];

          nameTargets.forEach((el) => {
            const s = SplitText.create(el, { type: "chars", mask: "chars" });
            splits.push(s);
            chars.push(...s.chars);
          });

          const sigPath = root.querySelector<SVGPathElement>("[data-sig-path]");

          // 1. Choreographed entrance timeline with custom editorial easing + DrawSVG signature
          const tl = gsap.timeline({ defaults: { ease: "editorial" } });
          tl.from("[data-hero-portrait]", { scale: 0.9, rotateZ: -4, opacity: 0, duration: 0.56 })
            .from(
              chars,
              {
                yPercent: 114,
                rotateZ: 2.6,
                opacity: 0,
                duration: 0.72,
                stagger: 0.022,
              },
              "-=0.4",
            );

          if (sigPath) {
            tl.fromTo(
              sigPath,
              { drawSVG: "0% 0%" },
              { drawSVG: "0% 100%", duration: 0.82, ease: "inkDraw" },
              "-=0.46",
            );
          }

          tl.from("[data-hero-meta]", { y: 12, opacity: 0, duration: 0.46 }, "-=0.52")
            .to(
              "[data-hero-tagline]",
              {
                duration: 0.72,
                scrambleText: {
                  text: HERO_DATA.tagline,
                  chars: "mlai01x",
                  speed: 0.45,
                  revealDelay: 0.08,
                },
              },
              "-=0.4",
            )
            .from(
              "[data-hero-stage]",
              {
                y: 22,
                scale: 0.972,
                clipPath: "inset(4% 0% 0% 0% round 26px)",
                duration: 0.74,
              },
              "-=0.58",
            )
            .from("[data-hero-cta]", { y: 14, scale: 0.94, opacity: 0, duration: 0.46 }, "-=0.38");

          // 2. Hero-to-Story scrubbed portal takeover: display name parts like curtains while stage expands
          const scrollTl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });

          scrollTl
            .to(
              "[data-hero-portrait-scroll]",
              {
                y: desktop ? -68 : -24,
                rotateZ: desktop ? -12 : -5,
                opacity: 0.25,
                force3D: true,
              },
              0,
            )
            .to(
              "[data-hero-first-wrap]",
              {
                x: desktop ? -84 : -22,
                y: desktop ? -26 : -10,
                opacity: 0.16,
                force3D: true,
              },
              0,
            )
            .to(
              "[data-hero-last-wrap]",
              {
                x: desktop ? 94 : 24,
                y: desktop ? -16 : -6,
                opacity: 0.16,
                force3D: true,
              },
              0,
            )
            .fromTo(
              "[data-hero-stage-shell]",
              { scale: desktop ? 0.985 : 1, y: 0 },
              {
                scale: desktop ? 1.045 : 1.015,
                y: desktop ? 36 : 16,
                force3D: true,
              },
              0,
            )
            .fromTo(
              "[data-hero-stage-img]",
              { scale: 1.0, yPercent: 0 },
              { scale: desktop ? 1.19 : 1.12, yPercent: desktop ? 11 : 7, force3D: true },
              0,
            )
            .to(
              "[data-hero-cta-scroll]",
              {
                y: desktop ? -34 : -18,
                opacity: 0,
                force3D: true,
              },
              0,
            );

          return () => splits.forEach((s) => s.revert());
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="top"
      data-chapter="top"
      data-theme="light"
      className="relative flex flex-col justify-between pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-[max(1.75rem,env(safe-area-inset-top))] pb-2 sm:pb-4 overflow-x-clip"
    >
      <div className="site-container flex flex-col gap-3.5 sm:gap-5 pt-1 sm:pt-4">
        <header className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 sm:gap-6">
          <div className="flex flex-col gap-1.5 sm:gap-0 min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-6 min-w-0">
              <span data-hero-portrait-scroll className="inline-flex shrink-0 will-change-transform">
                <span ref={portraitTiltRef} className="inline-flex shrink-0">
                  <span
                    data-hero-portrait
                    className="relative inline-flex size-11 sm:size-24 md:size-28 shrink-0 overflow-hidden rounded-[24%] border-2 border-[#0f0f0e] bg-[#e4dfd3] shadow-[0.18rem_0.18rem_0_#0f0f0e] sm:shadow-[0.28rem_0.28rem_0_#0f0f0e]"
                  >
                    <img
                      src={HERO_DATA.portrait.src}
                      alt={HERO_DATA.portrait.alt}
                      width={HERO_DATA.portrait.width}
                      height={HERO_DATA.portrait.height}
                      fetchPriority="high"
                      className="absolute inset-0 size-full object-cover object-[center_22%]"
                    />
                  </span>
                </span>
              </span>

              <div className="flex flex-col gap-1.5 min-w-0">
                <h1
                  id="name"
                  className="flex flex-nowrap items-baseline gap-x-[0.16em] sm:gap-x-[0.22em] whitespace-nowrap text-[clamp(2.45rem,11vw,6.8rem)] leading-[0.94] text-[#0f0f0e]"
                >
                  <span data-hero-first-wrap className="inline-block will-change-transform">
                    <span
                      data-hero-split
                      className="font-sans-display font-semibold tracking-[-0.045em] inline-block"
                    >
                      {HERO_DATA.firstName}
                    </span>
                  </span>
                  <span
                    data-hero-last-wrap
                    className="font-serif-display font-light tracking-[-0.02em] relative inline-block pb-[0.1em] will-change-transform"
                  >
                    <span data-hero-split className="inline-block">
                      {HERO_DATA.lastName}
                    </span>
                    {/* Hand-drawn calligraphic signature stroke animated via GSAP DrawSVGPlugin */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 260 18"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute left-0 right-0 -bottom-[0.02em] w-full h-[0.16em] overflow-visible"
                    >
                      <path
                        data-sig-path
                        d="M3,12.5 C66,4.5 162,15.5 257,6.2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </span>
                </h1>

                {/* Desktop meta stays right under the name beside portrait */}
                <p
                  data-hero-meta
                  className="hidden sm:flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans-display text-[1.18rem] md:text-[1.26rem] font-medium text-[#444340]"
                >
                  <span className="inline-flex items-center gap-1.5 text-[#0f0f0e]">
                    <PinIcon className="size-4.5 shrink-0" />
                    {HERO_DATA.location}
                  </span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span data-hero-tagline>{HERO_DATA.tagline}</span>
                </p>
              </div>
            </div>

            {/* Mobile meta spans full width on one crisp line */}
            <p
              data-hero-meta
              className="flex sm:hidden items-center justify-center gap-1.5 whitespace-nowrap font-sans-display text-[clamp(0.86rem,3.6vw,1rem)] font-medium text-[#444340]"
            >
              <span className="inline-flex items-center gap-1 text-[#0f0f0e] shrink-0">
                <PinIcon className="size-4 shrink-0" />
                {HERO_DATA.location}
              </span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span data-hero-tagline className="truncate">{HERO_DATA.tagline}</span>
            </p>
          </div>
        </header>

        {/* Full-bleed stage photo with camera-dolly scroll depth & Liquid Glass CTA */}
        <div data-hero-stage-shell className="w-full will-change-transform">
          <figure
            data-hero-stage
            className="glass-card-isolate relative w-full aspect-[16/10] sm:aspect-[16/8.6] sm:max-h-[60vh] rounded-[26px] overflow-hidden border border-[#0f0f0e]/20 bg-[#121215] shadow-[0_24px_70px_rgba(15,15,14,0.16)]"
          >
            <img
              data-hero-stage-img
              src={HERO_DATA.stage.src}
              alt={HERO_DATA.stage.alt}
              width={HERO_DATA.stage.width}
              height={HERO_DATA.stage.height}
              fetchPriority="high"
              className="absolute inset-0 size-full object-cover object-[58%_28%] sm:object-[center_26%] will-change-transform"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-40 bg-gradient-to-t from-black/44 via-black/14 to-transparent"
            />

            <div
              data-hero-cta-scroll
              className="absolute inset-x-0 bottom-4 sm:bottom-6 z-10 flex justify-center px-4 will-change-transform"
            >
              <div data-hero-cta data-theme="dark">
                <button
                  type="button"
                  onClick={onScrollToStory}
                  className="group cursor-pointer outline-none rounded-full transition-transform duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#121215]"
                >
                  <Glass
                    variant="clear"
                    interactive
                    style={
                      {
                        borderRadius: 999,
                        padding: "clamp(0.75rem, 1.4vw, 1rem) clamp(1.4rem, 2.8vw, 2.2rem)",
                        "--lg-glass-clear": "rgb(14 14 18 / 0.24)",
                        "--lg-glass-clear-active": "rgb(14 14 18 / 0.38)",
                        "--lg-blur": "1.25px",
                        "--lg-saturate": 1.9,
                        "--lg-glass-bend": 2.2,
                        "--lg-glass-dispersion": 0.55,
                        "--lg-rim-shine": 1,
                      } as React.CSSProperties
                    }
                    className="inline-flex items-center gap-2.5 sm:gap-3 font-sans-display font-semibold text-[1.06rem] sm:text-[1.28rem] tracking-[-0.015em] text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]"
                  >
                    <span>learn more about me</span>
                    <span className="inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-y-0.5">
                      <ArrowDownIcon className="size-5 sm:size-6" />
                    </span>
                  </Glass>
                </button>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
