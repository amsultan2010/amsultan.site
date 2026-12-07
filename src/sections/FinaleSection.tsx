import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Glass } from "glisse";
import { BgField } from "@/components/BgField";
import { GlassSlideToBook } from "@/components/GlassSlideToBook";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  LinkChainIcon,
  ResumeDocIcon,
} from "@/components/Icons";
import { KineticMarquee } from "@/components/KineticMarquee";
import { RiyadhClock } from "@/components/RiyadhClock";
import { HERO_DATA, SOCIAL_LINKS } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function FinaleSection({ onBackToTop }: { onBackToTop: () => void }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const title = sectionRef.current?.querySelector<HTMLElement>("[data-finale-title]");
        let split: SplitText | null = null;

        if (title) {
          split = new SplitText(title, { type: "chars", mask: "chars" });
          gsap.from(split.chars, {
            yPercent: 112,
            rotateZ: 3,
            opacity: 0,
            duration: 0.68,
            stagger: 0.025,
            ease: "power3.out",
            scrollTrigger: { trigger: title, start: "top 86%", once: true },
          });
        }

        return () => split?.revert();
      });
    },
    { scope: sectionRef },
  );

  const openCal = () => {
    window.open(HERO_DATA.calHref, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      ref={sectionRef}
      id="contact"
      data-chapter="contact"
      data-theme="dark"
      className="relative obsidian-chapter rounded-t-[36px] sm:rounded-t-[48px] overflow-hidden pb-28 sm:pb-32"
    >
      {/* Crisp white waves & geometric shapes flowing across the Finale & Footer */}
      <BgField theme="dark" local />

      <div className="pointer-events-none absolute inset-x-0 top-16 flex flex-col gap-3 opacity-[0.06] text-[#efece4] z-[1]">
        <KineticMarquee words={["coffee chat", "riyadh", "cal.com", "let's talk"]} direction="left" speed={18} />
      </div>

      <section aria-labelledby="contact-title" className="relative z-10 pt-24 sm:pt-32 pb-16 sm:pb-24">
        <div className="site-container flex flex-col items-center text-center gap-7 sm:gap-9">
          <h2
            id="contact-title"
            data-finale-title
            className="font-sans-display font-semibold text-[clamp(3.3rem,10.5vw,8.8rem)] leading-[0.94] tracking-[-0.048em] text-[#efece4]"
          >
            coffee chat?
          </h2>

          <p className="font-serif-body font-light text-[clamp(1rem,1.75vw,1.35rem)] text-[#efece4]/84 md:whitespace-nowrap">
            chat about tech, ask about me, or let me intern with you
          </p>

          {/* Apple-Grade Spring-Physics Liquid Glass Slide-to-Book */}
          <div className="w-full flex flex-col items-center gap-6 pt-2">
            <GlassSlideToBook onConfirm={openCal} />

            {/* Crisp Monochrome Secondary Actions: Direct Cal Link + /links Page */}
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
              <a
                href={HERO_DATA.calHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#efece4] text-[#0a0a0c] px-6 py-3 font-sans-display font-semibold text-[0.98rem] transition-transform duration-150 active:scale-[0.97] hover:bg-white"
              >
                <span className="size-4 inline-flex items-center justify-center">
                  <CalendarIcon />
                </span>
                <span>book a meeting</span>
                <span className="size-4 inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRightIcon />
                </span>
              </a>

              <a href="/links" className="group outline-none">
                <Glass
                  variant="clear"
                  interactive
                  style={{ borderRadius: 999, padding: "11px 22px" }}
                  className="inline-flex items-center gap-2 font-sans-display font-medium text-[0.98rem] text-[#efece4]"
                >
                  <span className="size-4 inline-flex items-center justify-center">
                    <LinkChainIcon />
                  </span>
                  <span>all links</span>
                </Glass>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Colophon with Real Brand Logos (LinkedIn, GitHub, X, Instagram) + Resume & Links in Liquid Glass */}
      <footer className="relative z-10 pt-10 border-t border-white/12">
        <div className="site-container flex flex-col items-center gap-7">
          <nav aria-label="elsewhere" className="max-w-full">
            <Glass
              variant="clear"
              style={
                {
                  borderRadius: 999,
                  padding: "6px 10px",
                  "--lg-glass": "rgb(255 255 255 / 0.16)",
                  "--lg-glass-clear": "rgb(255 255 255 / 0.16)",
                  "--lg-blur": "6px",
                  "--lg-glass-bend": 1.45,
                  "--lg-rim-shine": 1,
                } as React.CSSProperties
              }
              className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5"
            >
              {SOCIAL_LINKS.map((item, idx) => (
                <span key={item.label} className="inline-flex items-center">
                  {idx === 2 && (
                    <span
                      aria-hidden="true"
                      className="hidden sm:inline-block w-px h-5 bg-white/18 mx-1.5"
                    />
                  )}
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-sans-display font-medium text-[0.9375rem] text-[#efece4]/92 hover:text-white hover:bg-white/12 active:scale-[0.97] transition-[background-color,color,transform] duration-150"
                  >
                    {"icon" in item && item.icon ? (
                      <img
                        src={item.icon}
                        alt=""
                        width={20}
                        height={20}
                        className="size-4 sm:size-[18px] rounded-[4px] object-cover shrink-0"
                      />
                    ) : item.kind === "resume" ? (
                      <span className="size-4 inline-flex items-center justify-center shrink-0">
                        <ResumeDocIcon />
                      </span>
                    ) : (
                      <span className="size-4 inline-flex items-center justify-center shrink-0">
                        <LinkChainIcon />
                      </span>
                    )}
                    <span>{item.label}</span>
                  </a>
                </span>
              ))}
            </Glass>
          </nav>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-sans-display text-[0.9375rem] text-[#efece4]/68">
            <span>© 2026 abdullah sultan</span>
            <span aria-hidden="true">·</span>
            <RiyadhClock />
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onBackToTop}
              className="text-[#efece4]/86 hover:text-white underline-offset-4 hover:underline transition-colors duration-200 cursor-pointer"
            >
              back to top ↑
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
