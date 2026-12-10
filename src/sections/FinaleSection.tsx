import { useRef } from "react";
import { Glass } from "glisse";
import { BgField } from "@/components/BgField";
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
  onBackToTop,
  onOpenCal,
}: {
  onBackToTop: () => void;
  onOpenCal: () => void;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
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
            yPercent: 114,
            rotateZ: 3.2,
            opacity: 0,
            duration: 0.72,
            stagger: 0.022,
            ease: "editorial",
            scrollTrigger: { trigger: title, start: "top 86%", once: true },
          });
        }

        // Scrubbed sculptural curtain ascent: display title, DrawSVG signature, and action stage
        const ascentTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top 92%",
            end: "top 28%",
            scrub: 0.45,
          },
        });

        if (titleWrap) {
          ascentTl.fromTo(
            titleWrap,
            { scale: 0.87, y: 52 },
            { scale: 1, y: 0, force3D: true },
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
            { y: 38 },
            { y: 0, force3D: true },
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
                scrub: 0.35,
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
    <div
      ref={sectionRef}
      id="contact"
      data-chapter="contact"
      data-theme="dark"
      className="relative obsidian-chapter rounded-t-[26px] overflow-hidden pb-28 sm:pb-32"
    >
      {/* Multi-layer GPU parallax white waves & geometric shapes */}
      <BgField theme="dark" local />

      <section aria-labelledby="contact-title" className="relative z-10 pt-14 sm:pt-32 pb-12 sm:pb-24">
        <div className="site-container flex flex-col items-center text-center gap-5 sm:gap-9">
          <div data-finale-title-wrap className="relative inline-flex flex-col items-center will-change-transform">
            <h2
              id="contact-title"
              data-finale-title
              className="font-sans-display font-semibold text-[clamp(3.3rem,10.5vw,8.8rem)] leading-[0.94] tracking-[-0.048em] text-[#efece4]"
            >
              coffee chat?
            </h2>
            {/* Scrubbed DrawSVG calligraphic ink underline */}
            <svg
              aria-hidden="true"
              viewBox="0 0 340 20"
              preserveAspectRatio="none"
              className="pointer-events-none mt-2 sm:mt-3 w-[68%] max-w-[26rem] h-[10px] sm:h-[14px] overflow-visible text-[#efece4]/72"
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
            className="font-serif-body font-light text-[clamp(1.12rem,1.9vw,1.48rem)] text-[#efece4]/86 md:whitespace-nowrap"
          >
            chat about tech, ask about me, or let me intern with you
          </p>

          {/* Apple-Grade Spring-Physics Liquid Glass Slide-to-Book */}
          <div data-finale-actions className="w-full flex flex-col items-center gap-6 pt-2 will-change-transform">
            <GlassSlideToBook confirmedLabel="opening booking…" onConfirm={onOpenCal} />

            {/* Crisp Monochrome Secondary Actions: Resume + /links Page */}
            <div data-glisse-refraction="off" className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
              <a
                href="/resume"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#efece4] text-[#0a0a0c] px-7 py-3.5 font-sans-display font-semibold text-[1.08rem] transition-transform duration-150 active:scale-[0.97] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c]"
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
                className="group outline-none rounded-full focus-visible:ring-2 focus-visible:ring-[#efece4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c]"
              >
                <Glass
                  variant="clear"
                  interactive
                  style={
                    {
                      borderRadius: 999,
                      padding: "13px 26px",
                      "--lg-glass-clear": "rgb(255 255 255 / 0.09)",
                      "--lg-blur": "1px",
                      "--lg-saturate": 1.85,
                      "--lg-glass-bend": 2.45,
                      "--lg-glass-dispersion": 0.7,
                      "--lg-rim-shine": 1,
                    } as React.CSSProperties
                  }
                  className="inline-flex items-center gap-2.5 font-sans-display font-medium text-[1.08rem] text-[#efece4]"
                >
                  <span className="size-4.5 inline-flex items-center justify-center">
                    <LinkChainIcon />
                  </span>
                  <span>all links</span>
                </Glass>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Colophon with Real Brand Logos (LinkedIn, GitHub, X, Instagram) in Liquid Glass */}
      <footer className="relative z-10 pt-10">
        <span
          data-finale-rule
          aria-hidden="true"
          className="block w-full h-px bg-white/14 origin-center absolute top-0 inset-x-0"
        />
        <div className="site-container flex flex-col items-center gap-7">
          <nav aria-label="elsewhere" data-glisse-refraction="off" className="max-w-full">
            <Glass
              variant="clear"
              style={
                {
                  borderRadius: 999,
                  padding: "6px 10px",
                  "--lg-glass": "rgb(255 255 255 / 0.085)",
                  "--lg-glass-clear": "rgb(255 255 255 / 0.085)",
                  "--lg-blur": "1.25px",
                  "--lg-saturate": 1.85,
                  "--lg-glass-bend": 2.4,
                  "--lg-glass-dispersion": 0.7,
                  "--lg-rim-shine": 1,
                } as React.CSSProperties
              }
              className="flex flex-nowrap items-center justify-center gap-0.5 sm:gap-1.5"
            >
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2 sm:px-4 py-2 font-sans-display font-medium text-[0.86rem] sm:text-[1.05rem] whitespace-nowrap text-[#efece4]/92 hover:text-white hover:bg-white/12 active:scale-[0.97] transition-[background-color,color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <img
                    loading="lazy"
                    src={item.icon}
                    alt=""
                    width={20}
                    height={20}
                    className="size-4 sm:size-5 rounded-[4px] object-cover shrink-0"
                  />
                  <span>{item.label}</span>
                </a>
              ))}
            </Glass>
          </nav>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-sans-display text-[1rem] sm:text-[1.06rem] text-[#efece4]/74">
            <span>© 2026 abdullah sultan</span>
            <span aria-hidden="true">·</span>
            <RiyadhClock />
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onBackToTop}
              className="text-[#efece4]/86 hover:text-white underline-offset-4 hover:underline transition-colors duration-200 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              back to top ↑
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
