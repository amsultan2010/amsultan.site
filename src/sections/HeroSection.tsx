import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Glass } from "glisse";
import { ArrowDownIcon, PinIcon } from "@/components/Icons";
import { HERO_DATA } from "@/data/portfolio";
import { attachSpringTilt } from "@/lib/springs";

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP);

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
      maxTilt: 8,
      maxShift: 6,
      hoverScale: 1.05,
      pressScale: 0.92,
      omega: 24,
      zeta: 0.62,
    });
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const nameTargets = sectionRef.current?.querySelectorAll<HTMLElement>("[data-hero-split]");
        const splits: SplitText[] = [];
        const chars: Element[] = [];

        nameTargets?.forEach((el) => {
          const s = SplitText.create(el, { type: "chars", mask: "chars" });
          splits.push(s);
          chars.push(...s.chars);
        });

        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
        tl.from("[data-hero-portrait]", { scale: 0.9, opacity: 0, duration: 0.48 })
          .from(
            chars,
            {
              yPercent: 112,
              rotateZ: 2.2,
              opacity: 0,
              duration: 0.62,
              stagger: 0.02,
            },
            "-=0.34",
          )
          .fromTo("[data-sig-pen]", { scaleX: 0 }, { scaleX: 1, duration: 0.52, ease: "power3.out" }, "-=0.38")
          .from("[data-hero-meta]", { y: 10, opacity: 0, duration: 0.42, ease: "power3.out" }, "-=0.38")
          .to(
            "[data-hero-tagline]",
            {
              duration: 0.68,
              scrambleText: {
                text: HERO_DATA.tagline,
                chars: "mlai01x",
                speed: 0.45,
                revealDelay: 0.08,
              },
            },
            "-=0.34",
          )
          .from("[data-hero-stage]", { y: 18, scale: 0.982, duration: 0.58, ease: "power3.out" }, "-=0.52")
          .from("[data-hero-cta]", { y: 12, opacity: 0, duration: 0.42, ease: "power3.out" }, "-=0.32");

        // Scroll-linked subtle depth parallax on the stage photo (pure GPU transform)
        const stage = sectionRef.current?.querySelector<HTMLElement>("[data-hero-stage]");
        const stageImg = sectionRef.current?.querySelector<HTMLElement>("[data-hero-stage-img]");
        if (stage && stageImg) {
          gsap.fromTo(
            stageImg,
            { scale: 1, yPercent: 0 },
            {
              scale: 1.06,
              yPercent: 4,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: "bottom top",
                scrub: 0.4,
              },
            },
          );
        }

        return () => splits.forEach((s) => s.revert());
      });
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

              <div className="flex flex-col gap-1.5 min-w-0">
                <h1
                  id="name"
                  className="flex flex-nowrap items-baseline gap-x-[0.16em] sm:gap-x-[0.22em] whitespace-nowrap text-[clamp(2.45rem,11vw,6.8rem)] leading-[0.94] text-[#0f0f0e]"
                >
                  <span
                    data-hero-split
                    className="font-sans-display font-semibold tracking-[-0.045em] inline-block"
                  >
                    {HERO_DATA.firstName}
                  </span>
                  <span className="font-serif-display font-light tracking-[-0.02em] relative inline-block pb-[0.07em]">
                    <span data-hero-split className="inline-block">
                      {HERO_DATA.lastName}
                    </span>
                    <span data-sig-pen className="sig-pen" aria-hidden="true" />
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

        {/* Full-bleed stage photo with oversized Liquid Glass learn-more pill anchored at bottom center */}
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
            className="absolute inset-0 size-full object-cover object-[center_32%] will-change-transform"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-40 bg-gradient-to-t from-black/44 via-black/14 to-transparent"
          />

          <div
            data-hero-cta
            data-theme="dark"
            className="absolute inset-x-0 bottom-4 sm:bottom-6 z-10 flex justify-center px-4"
          >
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
        </figure>
      </div>
    </section>
  );
}
