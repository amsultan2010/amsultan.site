import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Glass } from "glisse";
import { STORY_FACTS } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface TokenSegment {
  kind: "text" | "strong" | "link" | "school";
  text: string;
  href?: string;
  icon?: string;
}

const MANIFESTO_SEGMENTS: TokenSegment[] = [
  { kind: "strong", text: "working towards a career in machine learning." },
  { kind: "text", text: " interned at " },
  { kind: "link", text: "cycls", href: "https://cycls.com", icon: "/images/projects/cycls-icon.png" },
  { kind: "text", text: ", after a summer at " },
  { kind: "link", text: "fschoolai", href: "https://fschoolai.com", icon: "/images/projects/fschoolai-icon.png" },
  { kind: "text", text: ". i founded and run " },
  { kind: "link", text: "z combinator", href: "https://www.zcombinator.club", icon: "/images/projects/zcombinator-icon.png" },
  { kind: "text", text: ". i built " },
  { kind: "link", text: "crosscode", href: "https://getcrosscode.dev", icon: "/images/projects/crosscode-icon.png" },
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
        const cards = gsap.utils.toArray<HTMLElement>("[data-story-card]");

        if (manifesto) {
          gsap.from(manifesto, {
            y: 20,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
            scrollTrigger: { trigger: manifesto, start: "top 88%", once: true },
          });
        }
        if (cards.length) {
          gsap.from(cards, {
            y: 18,
            opacity: 0,
            stagger: 0.08,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: { trigger: cards[0], start: "top 88%", once: true },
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
      className="relative starlight-chapter overflow-x-clip"
    >
      <div className="relative pt-5 pb-12 sm:pt-9 sm:pb-20">
        <div className="site-container flex flex-col gap-7 sm:gap-10">
          {/* Full-width editorial manifesto */}
          <div className="w-full">
            <p
              data-story-manifesto
              className="font-serif-display font-light text-[clamp(1.38rem,2.75vw,2.55rem)] leading-[1.38] sm:leading-[1.34] tracking-[-0.018em] text-[#0f0f0e] text-pretty max-w-[78rem]"
            >
              {MANIFESTO_SEGMENTS.map((seg, i) => {
                if (seg.kind === "strong") {
                  return (
                    <span key={i} className="font-sans-display font-semibold tracking-[-0.032em]">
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

          {/* Wide 3-column architectural highlight strip */}
          <ul
            data-glisse-refraction="off"
            className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch"
          >
            {STORY_FACTS.map((fact, idx) => {
              const num = `0${idx + 1}`;
              if (fact.emphasis) {
                return (
                  <li key={idx} data-story-card className="flex">
                    <div
                      data-theme="dark"
                      className="w-full rounded-[26px] border-2 border-[#0f0f0e] bg-[#0a0a0c] text-[#efece4] p-6 sm:p-7 lg:p-8 shadow-[0.35rem_0.35rem_0_#0f0f0e] flex flex-col justify-between gap-5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif-display font-light text-[1.6rem] sm:text-[1.9rem] leading-none tabular-nums-strict text-[#efece4]/55">
                          {num}
                        </span>
                        <span
                          aria-hidden="true"
                          className="size-2.5 rounded-full bg-[#efece4] shadow-[0_0_12px_rgba(239,236,228,0.65)]"
                        />
                      </div>
                      <p className="font-sans-display font-semibold text-[1.18rem] sm:text-[1.32rem] lg:text-[1.42rem] leading-[1.34] tracking-[-0.022em] text-white text-pretty">
                        {fact.text}
                      </p>
                    </div>
                  </li>
                );
              }

              return (
                <li key={idx} data-story-card className="flex">
                  <Glass
                    variant="clear"
                    style={
                      {
                        borderRadius: 26,
                        padding: "clamp(1.4rem, 2.4vw, 2rem)",
                        width: "100%",
                        "--lg-glass-clear": "rgb(255 255 255 / 0.16)",
                        "--lg-blur": "1.25px",
                        "--lg-saturate": 1.85,
                        "--lg-rim-shine": 1,
                      } as React.CSSProperties
                    }
                    className="flex flex-col justify-between gap-5 border border-[#0f0f0e]/12"
                  >
                    <span className="font-serif-display font-light text-[1.6rem] sm:text-[1.9rem] leading-none tabular-nums-strict text-[#0f0f0e]/45">
                      {num}
                    </span>
                    <p className="font-serif-body font-light text-[1.12rem] sm:text-[1.24rem] lg:text-[1.32rem] leading-[1.42] text-[#0f0f0e] text-pretty">
                      {fact.text}
                    </p>
                  </Glass>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
