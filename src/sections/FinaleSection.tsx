import { useRef } from "react";
import { GlassSlideToBook } from "@/components/GlassSlideToBook";
import {
  ArrowUpRightIcon,
  LinkChainIcon,
  ResumeDocIcon,
} from "@/components/Icons";
import { RiyadhClock } from "@/components/RiyadhClock";
import { SOCIAL_LINKS } from "@/data/portfolio";
import { gsap, SplitText, useGSAP } from "@/lib/motion";

export function FinaleSection({
  onOpenCal,
}: {
  onOpenCal: () => void;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);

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

          const title = root.querySelector<HTMLElement>("[data-finale-title]");
          const titleWrap = root.querySelector<HTMLElement>("[data-finale-title-wrap]");
          const inkPath = root.querySelector<SVGPathElement>("[data-finale-ink]");
          const sub = root.querySelector<HTMLElement>("[data-finale-sub]");
          const actionsWrap = root.querySelector<HTMLElement>("[data-finale-actions]");
          const footerRule = root.querySelector<HTMLElement>("[data-finale-rule]");
          const splits: SplitText[] = [];

          if (title) {
            const s = SplitText.create(title, { type: "chars", mask: "chars" });
            splits.push(s);
            gsap.from(s.chars, {
              yPercent: 118,
              rotateX: -72,
              rotateZ: 3.5,
              opacity: 0,
              duration: 0.78,
              stagger: 0.022,
              ease: "editorial",
              scrollTrigger: { trigger: title, start: "top 88%", once: true },
            });
          }

          // Scrubbed 3D sculptural curtain ascent
          const ascentTl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top 92%",
              end: "top 26%",
              scrub: true,
            },
          });

          if (titleWrap) {
            ascentTl.fromTo(
              titleWrap,
              { scale: 0.86, rotateX: desktop ? 24 : 10, y: 60 },
              { scale: 1, rotateX: 0, y: 0, force3D: "auto" },
              0,
            );
          }

          if (inkPath) {
            ascentTl.fromTo(
              inkPath,
              { drawSVG: "0% 0%" },
              { drawSVG: "0% 100%" },
              0.14,
            );
          }

          if (actionsWrap) {
            ascentTl.fromTo(
              actionsWrap,
              { y: 42, rotateX: desktop ? 14 : 6 },
              { y: 0, rotateX: 0, force3D: "auto" },
              0.05,
            );
          }

          if (sub) {
            const s = SplitText.create(sub, { type: "lines", mask: "lines" });
            splits.push(s);
            gsap.from(s.lines, {
              yPercent: 108,
              opacity: 0,
              duration: 0.6,
              stagger: 0.06,
              ease: "editorial",
              scrollTrigger: { trigger: sub, start: "top 88%", once: true },
            });
          }

          if (footerRule) {
            gsap.fromTo(
              footerRule,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: footerRule,
                  start: "top 98%",
                  end: "top 74%",
                  scrub: true,
                },
              },
            );
          }

          return () => splits.forEach((s) => s.revert());
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <div
      ref={sectionRef}
      id="contact"
      data-chapter="contact"
      data-theme="dark"
      className="relative obsidian-chapter rounded-t-[26px] overflow-x-clip pb-26 sm:pb-30"
    >
      <section aria-labelledby="contact-title" className="relative z-10 pt-10 sm:pt-16 pb-10 sm:pb-16">
        <div className="site-container stage-3d flex flex-col items-center text-center gap-6 sm:gap-9">
          <div data-finale-title-wrap className="plane-3d relative inline-flex flex-col items-center">
            <h2
              id="contact-title"
              data-finale-title
              className="font-sans-display font-semibold text-[clamp(2.2rem,9.2vw,8.2rem)] leading-[0.94] tracking-[-0.048em] text-[#efece4]"
            >
              coffee chat?
            </h2>
            <svg
              aria-hidden="true"
              viewBox="0 0 340 20"
              preserveAspectRatio="none"
              className="pointer-events-none mt-2.5 sm:mt-3 w-[68%] max-w-[26rem] h-[10px] sm:h-[14px] overflow-visible text-[#efece4]/78"
            >
              <path
                data-finale-ink
                d="M4,13.5 C96,3.5 224,17.5 336,6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          <p
            data-finale-sub
            className="font-serif-body type-sub text-[#efece4] max-w-[44ch]"
          >
            chat about tech, ask about me, or let me intern with you
          </p>

          {/* Spring-Physics Liquid Glass Slide-to-Book */}
          <div data-finale-actions className="plane-3d w-full flex flex-col items-center gap-6 pt-2">
            <GlassSlideToBook confirmedLabel="opening booking…" onConfirm={onOpenCal} />

            {/* Crisp Monochrome Secondary Actions: Resume + /links Page */}
            <div data-glisse-refraction="off" className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
              <a
                href="/resume"
                className="group press-tactile inline-flex items-center gap-2.5 rounded-full bg-[#efece4] text-[#0a0a0c] hover:bg-white px-7 py-3.5 font-sans-display font-semibold type-body focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c]"
              >
                <span className="size-4.5 inline-flex items-center justify-center">
                  <ResumeDocIcon />
                </span>
                <span>resume</span>
                <span className="size-4.5 inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRightIcon />
                </span>
              </a>

              <a
                href="/links"
                className="group press-tactile inline-flex items-center gap-2.5 rounded-full bg-[#131318] hover:bg-[#1c1c23] border border-white/18 px-7 py-3.5 font-sans-display font-medium type-body text-[#efece4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#efece4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c]"
              >
                <span className="size-4.5 inline-flex items-center justify-center">
                  <LinkChainIcon />
                </span>
                <span>all links</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Colophon with Brand Icons and Live Riyadh Clock */}
      <footer className="relative z-10 pt-10">
        <span
          data-finale-rule
          aria-hidden="true"
          className="block w-full h-px bg-white/14 origin-center absolute top-0 inset-x-0"
        />
        <div className="site-container flex flex-col items-center gap-7">
          <nav aria-label="elsewhere" className="w-full sm:w-auto max-w-[22rem] sm:max-w-full">
            <div className="rounded-[22px] sm:rounded-full bg-[#131318] border border-white/16 p-2 sm:px-2.5 sm:py-1.5 grid grid-cols-2 sm:flex sm:flex-nowrap items-center justify-center gap-1.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press-tactile inline-flex items-center justify-center gap-2 rounded-full px-3 sm:px-4 py-2 font-sans-display font-medium type-sm whitespace-nowrap text-[#efece4] hover:text-white hover:bg-[#1c1c23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <img
                    loading="lazy"
                    src={item.icon}
                    alt=""
                    width={20}
                    height={20}
                    className="size-4.5 sm:size-5 rounded-[4px] object-cover shrink-0"
                  />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </nav>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-sans-display type-sm text-[#d4d0c7]">
            <span>© 2026 abdullah sultan</span>
            <span aria-hidden="true">/</span>
            <RiyadhClock />
          </div>
        </div>
      </footer>
    </div>
  );
}
