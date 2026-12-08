import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Glass } from "glisse";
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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const manifesto = sectionRef.current?.querySelector<HTMLElement>("[data-story-manifesto]");
        const factItems = gsap.utils.toArray<HTMLElement>("[data-story-fact]");
        const factRules = gsap.utils.toArray<HTMLElement>("[data-story-rule]");

        if (manifesto) {
          gsap.from(manifesto, {
            y: 22,
            opacity: 0,
            duration: 0.72,
            ease: "power3.out",
            scrollTrigger: { trigger: manifesto, start: "top 86%", once: true },
          });
        }
        if (factRules.length) {
          gsap.fromTo(
            factRules,
            { scaleX: 0 },
            {
              scaleX: 1,
              stagger: 0.1,
              duration: 0.65,
              ease: "power3.out",
              scrollTrigger: { trigger: factRules[0], start: "top 86%", once: true },
            },
          );
        }
        if (factItems.length) {
          gsap.from(factItems, {
            y: 12,
            opacity: 0,
            stagger: 0.1,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: { trigger: factItems[0], start: "top 86%", once: true },
          });
        }
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      data-chapter="about"
      data-theme="light"
      className="relative starlight-chapter overflow-hidden"
    >
      <div
        className="relative pt-4 pb-12 sm:py-28 flex flex-col justify-center"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col gap-2 opacity-[0.11] text-[#0f0f0e]"
        >
          <KineticMarquee words={["learning", "building", "growing", "working"]} direction="left" speed={18} />
          <KineticMarquee words={["z combinator", "crosscode", "downforce", "cycls", "fschoolai"]} direction="right" speed={16} />
        </div>

        <div className="site-container grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-10 lg:gap-12">
          <div className="lg:col-span-7">
            <p
              data-story-manifesto
              className="font-serif-display font-light text-[clamp(1.48rem,5.2vw,3.35rem)] leading-[1.28] sm:leading-[1.24] tracking-[-0.018em] text-[#0f0f0e] text-pretty"
            >
              {MANIFESTO_SEGMENTS.map((seg, i) => {
                if (seg.kind === "strong") {
                  return (
                    <span key={i} className="font-sans-display font-semibold tracking-[-0.03em]">
                      {seg.text}
                    </span>
                  );
                }
                if (seg.kind === "link" && seg.href) {
                  return (
                    <a
                      key={i}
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
                    <span key={i} className="bio-inline">
                      {seg.icon && <img src={seg.icon} alt="" width={64} height={64} />}
                      {seg.text}
                    </span>
                  );
                }
                return <span key={i}>{seg.text}</span>;
              })}
            </p>
          </div>

          <div data-glisse-refraction="off" className="lg:col-span-5">
            <Glass
              variant="clear"
              style={
                {
                  borderRadius: 26,
                  padding: "clamp(1.2rem, 3vw, 2.35rem)",
                  "--lg-glass-clear": "rgb(255 255 255 / 0.09)",
                  "--lg-blur": "1px",
                  "--lg-saturate": 1.8,
                  "--lg-rim-shine": 1,
                } as React.CSSProperties
              }
            >
              <ul className="flex flex-col gap-4 sm:gap-7">
                {STORY_FACTS.map((fact, idx) => (
                  <li key={idx} className="flex flex-col gap-2 sm:gap-3">
                    <span
                      data-story-rule
                      className="section-rule bg-[#0f0f0e]/24"
                      aria-hidden="true"
                    />
                    <span
                      data-story-fact
                      className={
                        fact.emphasis
                          ? "font-sans-display font-semibold text-[1.08rem] sm:text-[1.35rem] leading-[1.35] tracking-[-0.02em] text-[#0f0f0e]"
                          : "font-serif-body font-light text-[0.98rem] sm:text-[1.125rem] leading-[1.48] sm:leading-[1.52] text-[#0f0f0e]"
                      }
                    >
                      {fact.text}
                    </span>
                  </li>
                ))}
              </ul>
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}
