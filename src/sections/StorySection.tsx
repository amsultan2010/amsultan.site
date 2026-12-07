import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { GlassCard } from "@/components/liquid-glass";
import { KineticMarquee } from "@/components/KineticMarquee";
import { STORY_FACTS } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface TokenSegment {
  kind: "text" | "strong" | "link" | "school";
  text: string;
  href?: string;
  icon?: string;
}

const MANIFESTO_SEGMENTS: TokenSegment[] = [
  { kind: "strong", text: "future machine learning engineer." },
  { kind: "text", text: " interning at " },
  { kind: "link", text: "cycls", href: "https://cycls.com", icon: "/images/projects/cycls-icon.png" },
  { kind: "text", text: ", after a summer at " },
  { kind: "link", text: "fschoolai", href: "https://fschoolai.com", icon: "/images/projects/fschoolai-icon.png" },
  { kind: "text", text: ". i built " },
  { kind: "link", text: "crosscode", href: "https://getcrosscode.dev", icon: "/images/projects/crosscode-icon.png" },
  { kind: "text", text: ". i founded and run " },
  { kind: "link", text: "z combinator", href: "https://www.zcombinator.club", icon: "/images/projects/zcombinator-icon.png" },
  { kind: "text", text: ". currently in my junior year of high school at " },
  { kind: "school", text: "ais-r", icon: "/images/logosicons/aisr.png" },
  { kind: "text", text: "." },
];

export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop pinned scrollytelling stage
      mm.add("(min-width: 961px) and (prefers-reduced-motion: no-preference)", () => {
        const tokens = gsap.utils.toArray<HTMLElement>("[data-story-token]");
        const factItems = gsap.utils.toArray<HTMLElement>("[data-story-fact]");
        const factRules = gsap.utils.toArray<HTMLElement>("[data-story-rule]");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinRef.current,
            start: "top top",
            end: "+=115%",
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.fromTo(
          tokens,
          { opacity: 0.16, y: 10 },
          { opacity: 1, y: 0, stagger: 0.035, ease: "none", duration: 1 },
          0,
        )
          .fromTo(
            factRules,
            { scaleX: 0 },
            { scaleX: 1, stagger: 0.16, ease: "none", duration: 0.45 },
            0.35,
          )
          .fromTo(
            factItems,
            { opacity: 0.2, x: 18 },
            { opacity: 1, x: 0, stagger: 0.16, ease: "none", duration: 0.45 },
            0.38,
          );
      });

      // Mobile / tablet non-pinned smooth scrub
      mm.add("(max-width: 960px) and (prefers-reduced-motion: no-preference)", () => {
        const tokens = gsap.utils.toArray<HTMLElement>("[data-story-token]");
        gsap.fromTo(
          tokens,
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.03,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 78%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      data-chapter="about"
      data-chapter-theme="light"
      className="relative starlight-chapter overflow-hidden"
    >
      <div
        ref={pinRef}
        className="relative min-h-[82vh] lg:min-h-[100dvh] flex flex-col justify-center py-20 lg:py-16"
      >
        {/* Giant kinetic typography sliding behind the clear Liquid Glass facts panel */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col gap-2 opacity-[0.075] text-[#0f0f0e]">
          <KineticMarquee words={["machine learning", "building", "shipping", "riyadh"]} direction="left" speed={18} />
          <KineticMarquee words={["cycls", "crosscode", "z combinator", "1590 sat"]} direction="right" speed={16} />
        </div>

        <div className="site-container grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          {/* Manifesto column */}
          <div className="lg:col-span-7">
            <p className="font-serif-display font-light text-[clamp(1.95rem,3.8vw,3.35rem)] leading-[1.24] tracking-[-0.018em] text-[#0f0f0e] text-pretty">
              {MANIFESTO_SEGMENTS.map((seg, i) => {
                if (seg.kind === "strong") {
                  return (
                    <span key={i} className="font-sans-display font-semibold tracking-[-0.03em]">
                      {seg.text.split(" ").map((word, wIdx) => (
                        <span key={wIdx}>
                          <span data-story-token className="inline-block">
                            {word}
                          </span>{" "}
                        </span>
                      ))}
                    </span>
                  );
                }
                if (seg.kind === "link" && seg.href) {
                  return (
                    <a
                      key={i}
                      data-story-token
                      href={seg.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bio-inline"
                    >
                      {seg.icon && <img src={seg.icon} alt="" width={64} height={64} />}
                      {seg.text}
                    </a>
                  );
                }
                if (seg.kind === "school") {
                  return (
                    <span key={i} data-story-token className="bio-inline">
                      {seg.icon && <img src={seg.icon} alt="" width={64} height={64} />}
                      {seg.text}
                    </span>
                  );
                }
                return (
                  <span key={i}>
                    {seg.text.split(/(\s+)/).map((part, pIdx) =>
                      /^\s+$/.test(part) || !part ? (
                        part
                      ) : (
                        <span key={pIdx} data-story-token className="inline-block">
                          {part}
                        </span>
                      ),
                    )}
                  </span>
                );
              })}
            </p>
          </div>

          {/* Refracting Liquid Glass Facts Card floating over kinetic backdrop */}
          <div className="lg:col-span-5">
            <GlassCard
              live
              blur={5}
              tint={0.58}
              className="p-7 sm:p-9 rounded-[28px]"
            >
              <ul className="flex flex-col gap-7">
                {STORY_FACTS.map((fact, idx) => (
                  <li key={idx} className="flex flex-col gap-3">
                    <span
                      data-story-rule
                      className="section-rule bg-[#0f0f0e]/25"
                      aria-hidden="true"
                    />
                    <span
                      data-story-fact
                      className={
                        fact.emphasis
                          ? "font-sans-display font-semibold text-[1.22rem] sm:text-[1.35rem] leading-[1.35] tracking-[-0.02em] text-[#0f0f0e]"
                          : "font-serif-body font-light text-[1.125rem] leading-[1.52] text-[#1c1c1a]"
                      }
                    >
                      {fact.text}
                    </span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          </div>
        </div>
      </div>
    </section>
  );
}
