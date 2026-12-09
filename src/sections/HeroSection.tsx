import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Button, Glass } from "glisse";
import { ArrowDownIcon, ArrowUpRightIcon, PinIcon } from "@/components/Icons";
import { HERO_DATA } from "@/data/portfolio";
import { attachSpringTilt } from "@/lib/springs";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroSection({
  onScrollToStory,
  onOpenCal,
}: {
  onScrollToStory: () => void;
  onOpenCal: () => void;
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
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-hero-portrait]", { scale: 0.94, opacity: 0, duration: 0.42 })
          .from("[data-hero-word]", { yPercent: 20, opacity: 0, duration: 0.52, stagger: 0.06 }, "-=0.32")
          .fromTo("[data-sig-pen]", { scaleX: 0 }, { scaleX: 1, duration: 0.48 }, "-=0.32")
          .from("[data-hero-meta]", { y: 10, opacity: 0, duration: 0.38 }, "-=0.32")
          .from("[data-hero-cta]", { y: 10, opacity: 0, duration: 0.38 }, "-=0.34")
          .from("[data-hero-stage]", { y: 18, scale: 0.985, duration: 0.56 }, "-=0.34");

        gsap.to("[data-hero-left-word]", {
          xPercent: -6,
          ease: "none",
          force3D: true,
          scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-right-word]", {
          xPercent: 6,
          ease: "none",
          force3D: true,
          scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: true },
        });

        gsap.fromTo(
          "[data-hero-stage-img]",
          { scale: 1.14, yPercent: -4 },
          {
            scale: 1.08,
            yPercent: 4,
            ease: "none",
            force3D: true,
            scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: true },
          },
        );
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
      className="relative sm:min-h-[100dvh] flex flex-col justify-between pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-[max(1.75rem,env(safe-area-inset-top))] pb-6 sm:pb-24 overflow-hidden"
    >
      <div className="site-container flex flex-col gap-3.5 sm:gap-5 pt-1 sm:pt-4">
        <header className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 sm:gap-6">
          <div className="flex flex-col gap-1.5 sm:gap-0 min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-6 min-w-0">
              <span ref={portraitTiltRef} className="inline-flex shrink-0 cursor-pointer">
                <span
                  data-hero-portrait
                  className="relative inline-flex size-10 sm:size-24 md:size-28 shrink-0 overflow-hidden rounded-[24%] border-2 border-[#0f0f0e] bg-[#e4dfd3] shadow-[0.18rem_0.18rem_0_#0f0f0e] sm:shadow-[0.28rem_0.28rem_0_#0f0f0e]"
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
                    data-hero-word
                    data-hero-left-word
                    className="font-sans-display font-semibold tracking-[-0.045em] inline-block"
                  >
                    {HERO_DATA.firstName}
                  </span>
                  <span
                    data-hero-word
                    data-hero-right-word
                    className="font-serif-display font-light tracking-[-0.02em] relative inline-block pb-[0.07em]"
                  >
                    {HERO_DATA.lastName}
                    <span data-sig-pen className="sig-pen" aria-hidden="true" />
                  </span>
                </h1>

                {/* Desktop meta stays right under the name beside portrait */}
                <p
                  data-hero-meta
                  className="hidden sm:flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans-display text-[1.06rem] font-medium text-[#444340]"
                >
                  <span className="inline-flex items-center gap-1.5 text-[#0f0f0e]">
                    <PinIcon className="size-4 shrink-0" />
                    {HERO_DATA.location}
                  </span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span>{HERO_DATA.tagline}</span>
                </p>
              </div>
            </div>

            {/* Mobile meta spans full width so location + tagline sit on one crisp line */}
            <p
              data-hero-meta
              className="flex sm:hidden items-center justify-center gap-1.5 whitespace-nowrap font-sans-display text-[clamp(0.7rem,3.15vw,0.88rem)] font-medium text-[#444340]"
            >
              <span className="inline-flex items-center gap-1 text-[#0f0f0e] shrink-0">
                <PinIcon className="size-3.5 shrink-0" />
                {HERO_DATA.location}
              </span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span className="truncate">{HERO_DATA.tagline}</span>
            </p>
          </div>
        </header>

        {/* Full-bleed architectural stage photo with top-left liquid glass coffee chat pill */}
        <figure
          data-hero-stage
          className="relative w-full aspect-[16/10] sm:aspect-[16/8.6] sm:max-h-[56vh] rounded-[26px] overflow-hidden border border-[#0f0f0e]/20 bg-[#121215] shadow-[0_24px_70px_rgba(15,15,14,0.16)]"
        >
          <img
            data-hero-stage-img
            src={HERO_DATA.stage.src}
            alt={HERO_DATA.stage.alt}
            width={HERO_DATA.stage.width}
            height={HERO_DATA.stage.height}
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-[center_32%]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/38 via-black/12 to-transparent"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/40 via-black/14 to-transparent"
          />

          <div
            data-hero-cta
            data-theme="dark"
            className="absolute top-3 left-3 sm:top-5 sm:left-5 z-10"
          >
            <Button
              variant="glass"
              size="md"
              onClick={onOpenCal}
              style={
                {
                  "--lg-field-glass": "rgb(14 14 18 / 0.24)",
                  "--lg-field-glass-active": "rgb(14 14 18 / 0.38)",
                  "--lg-blur": "1.5px",
                  "--lg-saturate": 1.9,
                  "--lg-glass-bend": 1.8,
                  "--lg-glass-dispersion": 0,
                  "--lg-rim-shine": 1,
                } as React.CSSProperties
              }
              className="font-sans-display font-medium [text-shadow:0_1px_8px_rgba(0,0,0,0.55)]"
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="underline underline-offset-4 decoration-white/80">book a coffee chat</span>
                <ArrowUpRightIcon className="size-3.5 sm:size-4 shrink-0" />
              </span>
            </Button>
          </div>

          <div
            data-theme="dark"
            className="hidden sm:flex absolute inset-x-6 bottom-6 items-center justify-end"
          >
            <Glass
              variant="clear"
              style={
                {
                  borderRadius: 999,
                  padding: "9px 18px",
                  "--lg-glass-clear": "rgb(255 255 255 / 0.08)",
                  "--lg-glass-bend": 1.75,
                  "--lg-glass-dispersion": 0,
                  "--lg-blur": "1px",
                  "--lg-saturate": 1.9,
                  "--lg-rim-shine": 1,
                } as React.CSSProperties
              }
              className="inline-flex items-center font-sans-display text-[0.9rem] font-semibold text-white tracking-[-0.01em] [text-shadow:0_1px_8px_rgba(0,0,0,0.55)]"
            >
              {HERO_DATA.stage.caption}
            </Glass>
          </div>
        </figure>

        {/* Centered liquid glass learn-more pill directly below the hero image */}
        <div className="flex justify-center pt-1 sm:pt-2">
          <Button
            variant="glass"
            size="lg"
            icon={<ArrowDownIcon />}
            onClick={onScrollToStory}
            style={
              {
                "--lg-field-glass": "rgb(255 255 255 / 0.22)",
                "--lg-field-glass-active": "rgb(255 255 255 / 0.36)",
                "--lg-blur": "1.5px",
                "--lg-saturate": 1.85,
                "--lg-glass-bend": 1.75,
                "--lg-glass-dispersion": 0,
                "--lg-rim-shine": 1,
              } as React.CSSProperties
            }
            className="font-sans-display font-medium"
          >
            learn more about me
          </Button>
        </div>
      </div>
    </section>
  );
}
