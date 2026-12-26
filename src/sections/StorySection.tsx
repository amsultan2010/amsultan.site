import { Fragment, useRef } from "react";
import { KineticCopy } from "@/components/KineticNumber";
import { STORY_FACTS } from "@/data/portfolio";
import { animateKineticNumbers } from "@/lib/kinetic";
import { gsap, onEnterOnce, useGSAP } from "@/lib/motion";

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
        className={
          strong
            ? "font-sans-display font-semibold tracking-[-0.032em] inline-block"
            : "inline-block"
        }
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

          const cleanups: (() => void)[] = [];
          const manifesto = root.querySelector<HTMLElement>("[data-manifesto]");
          const chips = root.querySelectorAll<HTMLElement>("[data-manifesto-chip]");
          const mlInk = root.querySelector<SVGPathElement>("[data-ml-ink]");
          const hRule = root.querySelector<HTMLElement>("[data-story-rule]");
          const vRule = root.querySelector<HTMLElement>("[data-story-vrule]");
          const proofItems = root.querySelectorAll<HTMLElement>("[data-story-proof]");
          const focal = root.querySelector<HTMLElement>("[data-story-focal]");

          if (manifesto) {
            if (mlInk) gsap.set(mlInk, { drawSVG: "0% 0%" });
            cleanups.push(
              onEnterOnce(
                manifesto,
                () => {
                  const readTl = gsap.timeline();
                  readTl.fromTo(
                    manifesto,
                    { y: 18, opacity: 0.78 },
                    { y: 0, opacity: 1, duration: 0.62, ease: "editorial", clearProps: "transform,opacity" },
                    0,
                  );
                  if (mlInk) {
                    readTl.to(mlInk, { drawSVG: "0% 100%", duration: 0.72, ease: "inkDraw" }, 0.08);
                  }
                  if (chips.length) {
                    readTl.fromTo(
                      chips,
                      { y: 10, scale: 0.94 },
                      {
                        y: 0,
                        scale: 1,
                        stagger: 0.06,
                        duration: 0.42,
                        ease: "editorial",
                        clearProps: "transform",
                      },
                      0.12,
                    );
                  }
                },
                "0px 0px -10% 0px",
              ),
            );
          }

          if (hRule) {
            gsap.set(hRule, { scaleX: 0 });
            cleanups.push(
              onEnterOnce(hRule, () => {
                gsap.to(hRule, { scaleX: 1, duration: 0.75, ease: "editorial", clearProps: "transform" });
              }),
            );
          }

          if (vRule && desktop) {
            gsap.set(vRule, { scaleY: 0 });
            cleanups.push(
              onEnterOnce(vRule, () => {
                gsap.to(vRule, { scaleY: 1, duration: 0.75, ease: "editorial", clearProps: "transform" });
              }),
            );
          }

          if (proofItems.length) {
            cleanups.push(
              onEnterOnce(proofItems[0], () => {
                gsap.from(proofItems, {
                  y: 18,
                  opacity: 0.72,
                  duration: 0.56,
                  stagger: 0.08,
                  ease: "editorial",
                  clearProps: "transform,opacity",
                });
              }),
            );
          }

          if (focal) {
            gsap.set(focal, { y: 20, opacity: 0 });
            cleanups.push(
              onEnterOnce(focal, () => {
                gsap.to(focal, {
                  y: 0,
                  opacity: 1,
                  duration: 0.66,
                  ease: "editorial",
                  clearProps: "transform,opacity",
                });
              }),
            );
          }

          cleanups.push(animateKineticNumbers(root, { duration: 0.75, stagger: 0.06 }));
          return () => cleanups.forEach((fn) => fn());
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
      <div className="relative pt-6 pb-12 sm:pt-14 sm:pb-24">
        <div className="site-container flex flex-col gap-8 sm:gap-12">
          <p
            data-manifesto
            className="font-serif-display font-light text-[clamp(1.75rem,3vw,2.85rem)] leading-[1.4] tracking-[-0.008em] [word-spacing:0.04em] text-[#0f0f0e] text-pretty max-w-[82rem]"
          >
            {MANIFESTO_SEGMENTS.map((seg, i) => {
              if (seg.kind === "strong") {
                return <Fragment key={i}>{renderWordTokens(seg.text, true)}</Fragment>;
              }
              if (seg.kind === "ml") {
                return (
                  <span
                    key={i}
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
                      data-manifesto-chip
                      href={seg.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bio-inline"
                    >
                      {seg.icon && <img src={seg.icon} alt="" width={64} height={64} loading="lazy" decoding="async" />}
                      {seg.text}
                    </a>
                    {seg.punct && <span className="inline-block">{seg.punct}</span>}
                  </span>
                );
              }
              if (seg.kind === "school") {
                return (
                  <span key={i} className="whitespace-nowrap">
                    <span data-manifesto-chip className="bio-inline">
                      {seg.icon && <img src={seg.icon} alt="" width={64} height={64} loading="lazy" decoding="async" />}
                      {seg.text}
                    </span>
                    {seg.punct && <span className="inline-block">{seg.punct}</span>}
                  </span>
                );
              }
              return <Fragment key={i}>{renderWordTokens(seg.text, false)}</Fragment>;
            })}
          </p>

          <div className="relative pt-8 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-0 items-stretch">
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
                  className="py-5 first:pt-0 last:pb-0 flex items-start gap-4 font-serif-body type-sub leading-[1.4] text-[#0f0f0e] text-pretty"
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
              <div className="relative lg:col-span-5 pt-6 lg:pt-0 border-t lg:border-t-0 border-[#0f0f0e]/22 lg:pl-10 flex items-center justify-center text-center">
                <span
                  data-story-vrule
                  aria-hidden="true"
                  className="hidden lg:block absolute left-0 top-0 bottom-0 w-px bg-[#0f0f0e]/22 origin-top"
                />
                <p
                  data-story-focal
                  className="font-sans-display font-semibold text-[clamp(1.75rem,2.4vw,2.25rem)] leading-[1.22] tracking-[-0.032em] text-[#0f0f0e] text-center text-balance max-w-[24ch] mx-auto"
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
