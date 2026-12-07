import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { GlassActionButton, GlassBadge, GlassButton } from "@/components/liquid-glass";
import { ArrowDownIcon, ArrowUpRightIcon, PinIcon } from "@/components/Icons";
import { HERO_DATA } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroSection({ onScrollToStory }: { onScrollToStory: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-hero-portrait]", { scale: 0.9, opacity: 0, duration: 0.58 })
          .from("[data-hero-word]", { yPercent: 28, opacity: 0, duration: 0.7, stagger: 0.08 }, "-=0.42")
          .fromTo("[data-sig-pen]", { scaleX: 0 }, { scaleX: 1, duration: 0.62 }, "-=0.4")
          .from("[data-hero-meta]", { y: 14, opacity: 0, duration: 0.5 }, "-=0.38")
          .from("[data-hero-cta]", { y: 14, opacity: 0, duration: 0.5 }, "-=0.42")
          .from("[data-hero-stage]", { y: 26, opacity: 0, scale: 0.975, duration: 0.72 }, "-=0.4");

        // Kinetic split parallax as you leave the hero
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

        // Stage image depth & cinematic zoom parallax
        gsap.fromTo(
          "[data-hero-stage-img]",
          { scale: 1.09, yPercent: -4 },
          {
            scale: 1.0,
            yPercent: 5,
            ease: "none",
            force3D: true,
            scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: true },
          },
        );

        // Subtle kinetic backdrop drift
        gsap.to("[data-hero-bg-type]", {
          xPercent: -14,
          ease: "none",
          force3D: true,
          scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: sectionRef },
  );

  const openCoffeeChat = async () => {
    window.open(HERO_DATA.calHref, "_blank", "noopener,noreferrer");
    await new Promise((r) => setTimeout(r, 420));
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      data-chapter="top"
      data-chapter-theme="light"
      className="relative min-h-[100dvh] flex flex-col justify-between pt-[max(1.75rem,env(safe-area-inset-top))] pb-24 sm:pb-28 overflow-hidden"
    >
      {/* Oversized kinetic watermark behind hero for glass depth */}
      <div
        data-hero-bg-type
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-[14%] -left-[6%] whitespace-nowrap opacity-[0.045] text-[#0f0f0e]"
      >
        <span className="kinetic-word-giant">abdullah sultan · riyadh · ml/rl · founder · </span>
      </div>

      <div className="site-container flex flex-col gap-7 sm:gap-9 pt-2 sm:pt-5">
        {/* Top editorial row */}
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <span
              data-hero-portrait
              className="relative inline-flex size-16 sm:size-24 md:size-28 shrink-0 overflow-hidden rounded-[24%] border-2 border-[#0f0f0e] bg-[#e4dfd3] shadow-[0.28rem_0.28rem_0_#0f0f0e]"
            >
              <img
                src={HERO_DATA.portrait.src}
                alt={HERO_DATA.portrait.alt}
                width={HERO_DATA.portrait.width}
                height={HERO_DATA.portrait.height}
                fetchPriority="high"
                className="size-full object-cover object-[center_22%]"
              />
            </span>

            <div className="flex flex-col gap-1.5 min-w-0">
              <h1
                id="name"
                className="flex flex-wrap items-baseline gap-x-[0.22em] text-[clamp(2.85rem,7.5vw,6.8rem)] leading-[0.92] text-[#0f0f0e]"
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

              <p
                data-hero-meta
                className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans-display text-[0.95rem] sm:text-[1.06rem] font-medium text-[#444340]"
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

          {/* Primary Liquid Glass Droplet-Merge CTA */}
          <div data-hero-cta className="shrink-0">
            <GlassActionButton
              material="tinted"
              size="lg"
              className="bg-[#0f0f0e] text-[#efece4] font-sans-display text-[1rem] sm:text-[1.08rem]"
              pendingLabel="opening cal"
              successLabel="opened cal.com"
              resetAfter={2200}
              icon={<ArrowUpRightIcon className="size-[18px]" />}
              onAction={openCoffeeChat}
              aria-label="book a coffee chat on cal.com"
            >
              <span>
                <span className="font-serif-body font-light">book a </span>coffee chat
              </span>
            </GlassActionButton>
          </div>
        </div>

        {/* Full-bleed architectural stage photo with real refracting Liquid Glass controls */}
        <figure
          data-hero-stage
          className="relative w-full aspect-[16/10] sm:aspect-[16/8.6] max-h-[66vh] rounded-[28px] overflow-hidden border border-[#0f0f0e]/20 bg-[#121215] shadow-[0_24px_70px_rgba(15,15,14,0.16)]"
        >
          <img
            data-hero-stage-img
            src={HERO_DATA.stage.src}
            alt={HERO_DATA.stage.alt}
            width={HERO_DATA.stage.width}
            height={HERO_DATA.stage.height}
            fetchPriority="high"
            className="size-full object-cover object-[center_32%]"
          />

          {/* Subtle bottom gradient for crisp contrast under floating glass */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/55 via-black/20 to-transparent"
          />

          {/* Floating Liquid Glass controls directly over moving photography */}
          <div
            data-chapter-theme="dark"
            className="absolute inset-x-4 sm:inset-x-6 bottom-4 sm:bottom-6 flex flex-wrap items-center justify-between gap-3"
          >
            <GlassButton
              material="clear"
              tint={0.34}
              size="md"
              onClick={onScrollToStory}
              icon={<ArrowDownIcon className="size-4" />}
              iconPosition="end"
              className="font-sans-display text-white"
            >
              learn more about me
            </GlassButton>

            <GlassBadge
              tint={0.44}
              speed={0.22}
              className="hidden sm:inline-flex items-center rounded-full bg-black/55 px-5 py-2 font-sans-display text-[0.875rem] font-medium text-[#efece4] max-w-[19rem]"
            >
              1590 sat · cycls · fschoolai · crosscode · z combinator
            </GlassBadge>
          </div>
        </figure>
      </div>
    </section>
  );
}
