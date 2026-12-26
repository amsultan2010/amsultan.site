import { useEffect, useRef } from "react";
import { Glass } from "glisse";
import { ArrowDownIcon, PinIcon } from "@/components/Icons";
import { HERO_DATA } from "@/data/portfolio";
import { gsap, observeInView, scrambleTextOnce, SplitText, subscribeScroll, useGSAP } from "@/lib/motion";
import { attachSpringTilt } from "@/lib/springs";

export function HeroSection({
  onScrollToStory,
}: {
  onScrollToStory: () => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitTiltRef = useRef<HTMLSpanElement>(null);
  const portraitScrollRef = useRef<HTMLSpanElement>(null);
  const firstWrapRef = useRef<HTMLSpanElement>(null);
  const lastWrapRef = useRef<HTMLSpanElement>(null);
  const stageImgRef = useRef<HTMLImageElement>(null);
  const ctaScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!portraitTiltRef.current) return;
    return attachSpringTilt(portraitTiltRef.current, {
      maxTilt: 14,
      maxShift: 9,
      hoverScale: 1.08,
      pressScale: 0.93,
      omega: 24,
      zeta: 0.58,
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
          const taglines = [...root.querySelectorAll<HTMLElement>("[data-hero-tagline]")];
          const stopScrambles = taglines.map((el) =>
            scrambleTextOnce(el, HERO_DATA.tagline, { chars: "mlai01x", duration: 0.62, delay: 0.24 }),
          );

          // 1. 3D Kinetic Character Flip-In + DrawSVG Signature + Scramble
          const tl = gsap.timeline({
            defaults: { ease: "editorial" },
            onComplete: () => {
              // Revert SplitText mask <div>s after intro finishes to keep DOM lean
              splits.forEach((s) => s.revert());
            },
          });
          tl.from("[data-hero-portrait]", {
            scale: 0.9,
            rotateY: -28,
            rotateZ: -6,
            opacity: 0,
            duration: 0.62,
            clearProps: "transform",
          }).from(
            chars,
            {
              yPercent: 118,
              rotateX: -72,
              rotateZ: 4,
              opacity: 0,
              transformOrigin: "50% 100% -20px",
              duration: 0.78,
              stagger: 0.022,
            },
            "-=0.44",
          );

          if (sigPath) {
            tl.fromTo(
              sigPath,
              { drawSVG: "0% 0%" },
              { drawSVG: "0% 100%", duration: 0.84, ease: "inkDraw" },
              "-=0.46",
            );
          }

          tl.from(
            "[data-hero-stage]",
            {
              y: 22,
              rotateX: 8,
              scale: 0.97,
              opacity: 0.85,
              duration: 0.68,
              clearProps: "transform",
            },
            0.08,
          )
            .from("[data-hero-meta]", { y: 12, rotateX: -20, opacity: 0, duration: 0.44, clearProps: "transform" }, 0.22)
            .from("[data-hero-cta]", { y: 12, scale: 0.94, opacity: 0, duration: 0.42, clearProps: "transform" }, 0.32);

          // 2. Visibility-gated GPU-composited scroll exit (zero ScrollTrigger rAF, zero layout reads on scroll)
          let heroH = root.offsetHeight || 820;
          let inView = true;
          let lastP = -1;

          const applyScrollExit = (scrollY: number) => {
            if (!inView) return;
            const p = Math.max(0, Math.min(1, scrollY / Math.max(1, heroH)));
            if (Math.abs(p - lastP) < 0.0005) return;
            lastP = p;

            if (portraitScrollRef.current) {
              const py = (desktop ? -72 : -26) * p;
              const rz = (desktop ? -12 : -5) * p;
              portraitScrollRef.current.style.transform =
                p === 0 ? "" : `translate3d(0, ${py.toFixed(1)}px, 0) rotate(${rz.toFixed(2)}deg)`;
              portraitScrollRef.current.style.opacity = p === 0 ? "" : (1 - 0.8 * p).toFixed(3);
            }
            if (firstWrapRef.current) {
              const fx = (desktop ? -110 : -24) * p;
              const fy = (desktop ? -32 : -10) * p;
              firstWrapRef.current.style.transform =
                p === 0 ? "" : `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0)`;
              firstWrapRef.current.style.opacity = p === 0 ? "" : (1 - 0.84 * p).toFixed(3);
            }
            if (lastWrapRef.current) {
              const lx = (desktop ? 116 : 24) * p;
              const ly = (desktop ? -20 : -6) * p;
              lastWrapRef.current.style.transform =
                p === 0 ? "" : `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
              lastWrapRef.current.style.opacity = p === 0 ? "" : (1 - 0.84 * p).toFixed(3);
            }
            if (stageImgRef.current) {
              const sc = 1.02 + ((desktop ? 1.18 : 1.1) - 1.02) * p;
              const sy = (desktop ? 9 : 5) * p;
              stageImgRef.current.style.transform = `translate3d(0, ${sy.toFixed(2)}%, 0) scale(${sc.toFixed(4)})`;
            }
            if (ctaScrollRef.current) {
              const cy = (desktop ? -32 : -16) * p;
              ctaScrollRef.current.style.transform =
                p === 0 ? "" : `translate3d(0, ${cy.toFixed(1)}px, 0)`;
              ctaScrollRef.current.style.opacity = p === 0 ? "" : (1 - p).toFixed(3);
            }
          };

          const ro =
            typeof ResizeObserver !== "undefined"
              ? new ResizeObserver(() => {
                  heroH = root.offsetHeight || 820;
                })
              : null;
          ro?.observe(root);

          const stopView = observeInView(
            root,
            (vis) => {
              inView = vis;
              if (vis) applyScrollExit(window.scrollY || 0);
            },
            "80px 0px",
          );
          const stopScroll = subscribeScroll((y) => applyScrollExit(y));
          applyScrollExit(window.scrollY || 0);

          return () => {
            ro?.disconnect();
            stopView();
            stopScroll();
            stopScrambles.forEach((fn) => fn());
            splits.forEach((s) => s.revert());
          };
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
      data-glisse-refraction="off"
      className="relative starlight-chapter flex flex-col justify-between pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-[max(1.75rem,env(safe-area-inset-top))] pb-4 sm:pb-8 overflow-x-clip"
    >
      <div className="site-container flex flex-col gap-4 sm:gap-6 pt-1 sm:pt-4">
        <header className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 sm:gap-6">
          <div className="flex flex-col gap-2 sm:gap-1 min-w-0">
            <div className="flex items-center gap-3 sm:gap-6 min-w-0">
              <span ref={portraitScrollRef} className="inline-flex shrink-0">
                <span ref={portraitTiltRef} className="inline-flex shrink-0">
                  <span
                    data-hero-portrait
                    className="relative inline-flex size-12 sm:size-24 md:size-28 shrink-0 overflow-hidden rounded-[24%] border border-[#0f0f0e] bg-[#e5e0d4] shadow-[0.22rem_0.22rem_0_#0f0f0e] sm:shadow-[0.34rem_0.34rem_0_#0f0f0e]"
                  >
                    <img
                      src={HERO_DATA.portrait.src}
                      alt={HERO_DATA.portrait.alt}
                      width={HERO_DATA.portrait.width}
                      height={HERO_DATA.portrait.height}
                      fetchPriority="high"
                      decoding="async"
                      className="absolute inset-0 size-full object-cover object-[center_22%]"
                    />
                  </span>
                </span>
              </span>

              <div className="flex flex-col gap-1.5 min-w-0">
                <h1
                  id="name"
                  aria-label={`${HERO_DATA.firstName} ${HERO_DATA.lastName}`}
                  className="flex flex-nowrap items-baseline gap-x-[0.16em] sm:gap-x-[0.22em] whitespace-nowrap text-[clamp(2.35rem,10.2vw,7.2rem)] leading-[0.94] text-[#0f0f0e]"
                >
                  <span ref={firstWrapRef} className="inline-block">
                    <span
                      data-hero-split
                      className="font-sans-display font-semibold tracking-[-0.045em] inline-block"
                    >
                      {HERO_DATA.firstName}
                    </span>
                  </span>{" "}
                  <span
                    ref={lastWrapRef}
                    className="font-serif-display font-light tracking-[-0.02em] relative inline-block pb-[0.1em]"
                  >
                    <span data-hero-split className="inline-block">
                      {HERO_DATA.lastName}
                    </span>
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

                {/* Desktop meta */}
                <p
                  data-hero-meta
                  className="hidden sm:flex flex-wrap items-center gap-x-3 gap-y-1 font-sans-display type-body font-medium text-[#4a4843]"
                >
                  <span className="inline-flex items-center gap-1.5 text-[#0f0f0e]">
                    <PinIcon className="size-4.5 shrink-0" />
                    {HERO_DATA.location}
                  </span>
                  <span aria-hidden="true" className="text-[#4a4843]">
                    /
                  </span>
                  <span data-hero-tagline style={{ contain: "layout style" }}>{HERO_DATA.tagline}</span>
                </p>
              </div>
            </div>

            {/* Mobile meta */}
            <p
              data-hero-meta
              className="flex sm:hidden items-center justify-center gap-2 whitespace-nowrap font-sans-display type-sm font-medium text-[#4a4843]"
            >
              <span className="inline-flex items-center gap-1 text-[#0f0f0e] shrink-0">
                <PinIcon className="size-4 shrink-0" />
                {HERO_DATA.location}
              </span>
              <span aria-hidden="true" className="text-[#4a4843]">
                /
              </span>
              <span data-hero-tagline className="truncate">{HERO_DATA.tagline}</span>
            </p>
          </div>
        </header>

        {/* Full-bleed Stage Portal with crisp frosted Glisse Liquid Glass CTA (zero 23-primitive SVG filter stall) */}
        <div className="w-full">
          <figure
            data-hero-stage
            className="glass-card-isolate relative w-full aspect-[16/10] sm:aspect-[16/8.4] sm:max-h-[62vh] rounded-[26px] overflow-hidden border border-[#0f0f0e]/22 bg-[#121215] shadow-[0_20px_48px_rgba(15,15,14,0.18)]"
          >
            <img
              ref={stageImgRef}
              src={HERO_DATA.stage.src}
              alt={HERO_DATA.stage.alt}
              width={HERO_DATA.stage.width}
              height={HERO_DATA.stage.height}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 size-full object-cover object-[58%_28%] sm:object-[center_26%]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-40 bg-gradient-to-t from-black/44 via-black/14 to-transparent"
            />

            <div
              ref={ctaScrollRef}
              className="absolute inset-x-0 bottom-4 sm:bottom-6 z-10 flex justify-center px-4"
            >
              <div data-hero-cta data-theme="dark">
                <button
                  type="button"
                  onClick={onScrollToStory}
                  className="group press-tactile cursor-pointer outline-none rounded-full focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#121215]"
                >
                  <Glass
                    variant="clear"
                    interactive
                    data-glisse-refraction="on"
                    style={
                      {
                        borderRadius: 999,
                        padding: "clamp(0.75rem, 1.4vw, 1rem) clamp(1.4rem, 2.8vw, 2.2rem)",
                        "--lg-glass-clear": "rgb(14 14 18 / 0.22)",
                        "--lg-glass-clear-active": "rgb(14 14 18 / 0.36)",
                        "--lg-blur": "0.65px",
                        "--lg-saturate": 1.95,
                        "--lg-glass-bend": 2.6,
                        "--lg-glass-dispersion": 0.78,
                        "--lg-rim-shine": 1,
                      } as React.CSSProperties
                    }
                    className="inline-flex items-center gap-2.5 sm:gap-3 font-sans-display font-semibold type-body tracking-[-0.015em] text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]"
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
