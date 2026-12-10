import { Fragment, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { KineticCopy } from "@/components/KineticNumber";
import { STORY_FACTS } from "@/data/portfolio";
import { animateKineticNumbers } from "@/lib/kinetic";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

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

function renderWordTokens(text: string, strong: boolean) {
  return text.split(/(\s+)/).map((chunk, idx) => {
    if (!chunk) return null;
    if (/^\s+$/.test(chunk)) return <Fragment key={idx}>{chunk}</Fragment>;
    return (
      <span
        key={idx}
        data-manifesto-token
        className={strong ? "font-sans-display font-semibold tracking-[-0.032em] inline" : "inline"}
      >
        {chunk}
      </span>
    );
  });
}

export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const proofPoints = STORY_FACTS.filter((fact) => !fact.emphasis);
  const focalPoint = STORY_FACTS.find((fact) => fact.emphasis);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const manifesto = root.querySelector<HTMLElement>("[data-manifesto]");
        const tokens = root.querySelectorAll<HTMLElement>("[data-manifesto-token]");
        const divider = root.querySelector<HTMLElement>("[data-story-rule]");
        const proofItems = root.querySelectorAll<HTMLElement>("[data-story-proof]");
        const focal = root.querySelector<HTMLElement>("[data-story-focal]");
        let focalSplit: SplitText | null = null;

        // Scroll-scrubbed reading spotlight across every word & inline brand chip
        if (manifesto && tokens.length) {
          gsap.fromTo(
            tokens,
            { opacity: 0.22 },
            {
              opacity: 1,
              stagger: 0.045,
              ease: "none",
              scrollTrigger: {
                trigger: manifesto,
                start: "top 86%",
                end: "bottom 56%",
                scrub: 0.35,
              },
            },
          );
        }

        if (divider) {
          gsap.fromTo(
            divider,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.75,
              ease: "power3.out",
              scrollTrigger: { trigger: divider, start: "top 88%", once: true },
            },
          );
        }

        if (proofItems.length) {
          gsap.from(proofItems, {
            y: 16,
            opacity: 0,
            duration: 0.56,
            stagger: 0.09,
            ease: "power3.out",
            scrollTrigger: { trigger: proofItems[0], start: "top 88%", once: true },
          });
        }

        if (focal) {
          focalSplit = SplitText.create(focal, { type: "lines", mask: "lines" });
          gsap.from(focalSplit.lines, {
            yPercent: 108,
            opacity: 0,
            duration: 0.65,
            stagger: 0.075,
            ease: "power3.out",
            scrollTrigger: { trigger: focal, start: "top 88%", once: true },
          });
        }

        animateKineticNumbers(root, { duration: 1.0, stagger: 0.08 });

        return () => focalSplit?.revert();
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
      <div className="relative pt-5 pb-14 sm:pt-9 sm:pb-22">
        <div className="site-container flex flex-col gap-8 sm:gap-11">
          {/* Full-width kinetic editorial manifesto */}
          <p
            data-manifesto
            className="font-serif-display font-light text-[clamp(1.38rem,2.75vw,2.55rem)] leading-[1.38] sm:leading-[1.34] tracking-[-0.018em] text-[#0f0f0e] text-pretty max-w-[82rem]"
          >
            {MANIFESTO_SEGMENTS.map((seg, i) => {
              if (seg.kind === "strong") {
                return <Fragment key={i}>{renderWordTokens(seg.text, true)}</Fragment>;
              }
              if (seg.kind === "link" && seg.href) {
                return (
                  <a
                    key={i}
                    data-manifesto-token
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
                  <span key={i} data-manifesto-token className="bio-inline">
                    {seg.icon && <img src={seg.icon} alt="" width={64} height={64} />}
                    {seg.text}
                  </span>
                );
              }
              return <Fragment key={i}>{renderWordTokens(seg.text, false)}</Fragment>;
            })}
          </p>

          {/* Open asymmetric editorial ledger: zero cards, kinetic inline stats */}
          <div className="relative pt-7 sm:pt-9 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-0 items-stretch">
            <span
              data-story-rule
              aria-hidden="true"
              className="section-rule absolute top-0 inset-x-0 bg-[#0f0f0e]/22"
            />
            <ul className="lg:col-span-7 lg:pr-10 flex flex-col divide-y divide-[#0f0f0e]/14">
              {proofPoints.map((fact, idx) => (
                <li
                  key={idx}
                  data-story-proof
                  className="py-5 first:pt-0 last:pb-0 flex items-start gap-4 font-serif-body font-light text-[1.18rem] sm:text-[1.38rem] lg:text-[1.46rem] leading-[1.42] text-[#0f0f0e] text-pretty"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.58em] size-2 rounded-full bg-[#0f0f0e] shrink-0"
                  />
                  <span>
                    <KineticCopy text={fact.text} numberClassName="font-sans-display font-semibold tracking-[-0.02em]" />
                  </span>
                </li>
              ))}
            </ul>

            {focalPoint && (
              <div className="lg:col-span-5 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#0f0f0e]/22 lg:pl-10 flex items-center">
                <p
                  data-story-focal
                  className="font-sans-display font-semibold text-[clamp(1.42rem,2.35vw,2.15rem)] leading-[1.22] tracking-[-0.032em] text-[#0f0f0e]"
                >
                  {focalPoint.text}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
