import { Fragment, useRef } from "react";
import { KineticCopy } from "@/components/KineticNumber";
import { STORY_FACTS } from "@/data/portfolio";
import { animateKineticNumbers } from "@/lib/kinetic";
import { gsap, useGSAP } from "@/lib/motion";

interface TokenSegment {
  kind: "text" | "strong" | "ml" | "link" | "school";
  text: string;
  href?: string;
  icon?: string;
  punct?: string;
}

const MANIFESTO_SEGMENTS: TokenSegment[] = [
  { kind: "strong", text: "working towards a career in " },
  { kind: "ml", text: "machine learning." },
  { kind: "text", text: " interned at " },
  { kind: "link", text: "cycls", href: "https://cycls.com", icon: "/images/projects/cycls-icon.png", punct: "," },
  { kind: "text", text: " after a summer at " },
  { kind: "link", text: "fschoolai", href: "https://fschoolai.com", icon: "/images/projects/fschoolai-icon.png", punct: "." },
  { kind: "text", text: " i founded and run " },
  { kind: "link", text: "z combinator", href: "https://www.zcombinator.club", icon: "/images/projects/zcombinator-icon.png", punct: "." },
  { kind: "text", text: " i built " },
  { kind: "link", text: "crosscode", href: "https://getcrosscode.dev", icon: "/images/projects/crosscode-icon.png", punct: "." },
  { kind: "text", text: " currently in my junior year of high school at " },
  { kind: "school", text: "ais-r", icon: "/images/logosicons/aisr.png", punct: "." },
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

      mm.add(
        {
          ok: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (context) => {
          const { ok, desktop } = context.conditions ?? {};
          if (!ok) return;

          const manifesto = root.querySelector<HTMLElement>("[data-manifesto]");
          const tokens = root.querySelectorAll<HTMLElement>("[data-manifesto-token]");
          const chips = root.querySelectorAll<HTMLElement>("[data-manifesto-chip]");
          const mlInk = root.querySelector<SVGPathElement>("[data-ml-ink]");
          const hRule = root.querySelector<HTMLElement>("[data-story-rule]");
          const vRule = root.querySelector<HTMLElement>("[data-story-vrule]");
          const ledger = root.querySelector<HTMLElement>("[data-story-ledger]");
          const proofCol = root.querySelector<HTMLElement>("[data-story-proof-col]");
          const focalCol = root.querySelector<HTMLElement>("[data-story-focal-col]");
          const proofItems = root.querySelectorAll<HTMLElement>("[data-story-proof]");
          const focal = root.querySelector<HTMLElement>("[data-story-focal]");

          // 1. Scrubbed reading spotlight + DrawSVG ink trace under "machine learning."
          if (manifesto && tokens.length) {
            const readTl = gsap.timeline({
              scrollTrigger: {
                trigger: manifesto,
                start: "top 86%",
                end: "bottom 50%",
                scrub: true,
              },
            });

            readTl.fromTo(
              tokens,
              { opacity: 0.2 },
              {
                opacity: 1,
                stagger: 0.045,
                ease: "none",
              },
              0,
            );

            if (mlInk) {
              readTl.fromTo(
                mlInk,
                { drawSVG: "0% 0%" },
                { drawSVG: "0% 100%", duration: 0.55, ease: "none" },
                0.08,
              );
            }

            if (chips.length) {
              readTl.fromTo(
                chips,
                { y: 10, scale: 0.96 },
                { y: 0, scale: 1, stagger: 0.14, duration: 0.35, ease: "editorial" },
                0.18,
              );
            }
          }

          // 2. Scrubbed architectural rules (horizontal + desktop vertical)
          if (hRule) {
            gsap.fromTo(
              hRule,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: hRule,
                  start: "top 92%",
                  end: "top 58%",
                  scrub: true,
                },
              },
            );
          }

          if (vRule && desktop) {
            gsap.fromTo(
              vRule,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: vRule,
                  start: "top 88%",
                  end: "bottom 56%",
                  scrub: true,
                },
              },
            );
          }

          // 3. Proof items staggered kinetic lift (keeps items legible on fast scroll)
          if (proofItems.length) {
            gsap.from(proofItems, {
              y: 22,
              opacity: 0.25,
              duration: 0.62,
              stagger: 0.09,
              ease: "editorial",
              scrollTrigger: { trigger: proofItems[0], start: "top 90%", once: true },
            });
          }

          if (focal) {
            gsap.fromTo(
              focal,
              { y: 20, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.72,
                ease: "editorial",
                clearProps: "transform",
                scrollTrigger: { trigger: focal, start: "top 88%", once: true },
              },
            );
          }

          // 4. Opposing magazine-spread parallax across the two editorial columns on desktop
          if (desktop && ledger && proofCol && focalCol) {
            gsap.fromTo(
              proofCol,
              { y: 20 },
              {
                y: -14,
                ease: "none",
                force3D: "auto",
                scrollTrigger: {
                  trigger: ledger,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
            gsap.fromTo(
              focalCol,
              { y: 50 },
              {
                y: -28,
                ease: "none",
                force3D: "auto",
                scrollTrigger: {
                  trigger: ledger,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }

          animateKineticNumbers(root, { duration: 1.05, stagger: 0.08 });
        },
      );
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
      <div className="relative pt-4 pb-10 sm:pt-10 sm:pb-20">
        <div className="site-container flex flex-col gap-6 sm:gap-11">
          {/* Full-width kinetic editorial manifesto */}
          <p
            data-manifesto
            className="font-serif-display font-light text-[clamp(1.38rem,2.75vw,2.55rem)] leading-[1.38] sm:leading-[1.34] tracking-[-0.018em] text-[#0f0f0e] text-pretty max-w-[82rem]"
          >
            {MANIFESTO_SEGMENTS.map((seg, i) => {
              if (seg.kind === "strong") {
                return <Fragment key={i}>{renderWordTokens(seg.text, true)}</Fragment>;
              }
              if (seg.kind === "ml") {
                return (
                  <span
                    key={i}
                    data-manifesto-token
                    className="relative inline-block font-sans-display font-semibold tracking-[-0.032em] whitespace-nowrap"
                  >
                    {seg.text}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 260 16"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute left-0 right-0 -bottom-[0.06em] w-full h-[0.2em] overflow-visible"
                    >
                      <path
                        data-ml-ink
                        d="M2,11 C74,4 186,14 258,5.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </span>
                );
              }
              if (seg.kind === "link" && seg.href) {
                return (
                  <span key={i} className="whitespace-nowrap">
                    <a
                      data-manifesto-token
                      data-manifesto-chip
                      href={seg.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bio-inline"
                    >
                      {seg.icon && <img src={seg.icon} alt="" width={64} height={64} />}
                      {seg.text}
                    </a>
                    {seg.punct && (
                      <span data-manifesto-token className="inline">
                        {seg.punct}
                      </span>
                    )}
                  </span>
                );
              }
              if (seg.kind === "school") {
                return (
                  <span key={i} className="whitespace-nowrap">
                    <span data-manifesto-token data-manifesto-chip className="bio-inline">
                      {seg.icon && <img src={seg.icon} alt="" width={64} height={64} />}
                      {seg.text}
                    </span>
                    {seg.punct && (
                      <span data-manifesto-token className="inline">
                        {seg.punct}
                      </span>
                    )}
                  </span>
                );
              }
              return <Fragment key={i}>{renderWordTokens(seg.text, false)}</Fragment>;
            })}
          </p>

          {/* Open asymmetric editorial ledger: zero cards, opposing parallax depth, kinetic inline stats */}
          <div
            data-story-ledger
            className="relative pt-7 sm:pt-9 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-0 items-stretch"
          >
            <span
              data-story-rule
              aria-hidden="true"
              className="section-rule absolute top-0 inset-x-0 bg-[#0f0f0e]/22"
            />
            <ul
              data-story-proof-col
              className="lg:col-span-7 lg:pr-10 flex flex-col divide-y divide-[#0f0f0e]/14"
            >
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
              <div
                data-story-focal-col
                className="relative lg:col-span-5 pt-6 lg:pt-0 border-t lg:border-t-0 border-[#0f0f0e]/22 lg:pl-10 flex items-center justify-center text-center"
              >
                <span
                  data-story-vrule
                  aria-hidden="true"
                  className="hidden lg:block absolute left-0 top-0 bottom-0 w-px bg-[#0f0f0e]/22 origin-top"
                />
                <p
                  data-story-focal
                  className="font-sans-display font-semibold text-[clamp(1.42rem,2.35vw,2.15rem)] leading-[1.24] tracking-[-0.032em] text-[#0f0f0e] text-center text-balance max-w-[24ch] mx-auto"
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
