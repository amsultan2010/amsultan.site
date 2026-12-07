import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Button, Glass, Sheet, Slider, Toolbar } from "glisse";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  CodeIcon,
  GlobeIcon,
  LinkChainIcon,
  ResumeDocIcon,
} from "@/components/Icons";
import { KineticMarquee } from "@/components/KineticMarquee";
import { RiyadhClock } from "@/components/RiyadhClock";
import { HERO_DATA, PUBLIC_LINKS, SOCIAL_LINKS } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function FinaleSection({ onBackToTop }: { onBackToTop: () => void }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [slideVal, setSlideVal] = useState(0);
  const [bookedToast, setBookedToast] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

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
    setBookedToast(true);
    window.setTimeout(() => {
      setBookedToast(false);
      setSlideVal(0);
    }, 2200);
  };

  const handleSlide = (v: number) => {
    setSlideVal(v);
    if (v >= 96 && !bookedToast) {
      openCal();
    }
  };

  const toolbarItems = [
    [
      { label: "resume", href: "/resume", icon: <ResumeDocIcon /> },
      { label: "links", href: "/links", icon: <LinkChainIcon /> },
    ],
    [
      { label: "linkedin", href: "https://www.linkedin.com/in/amsultan2010", target: "_blank", icon: <GlobeIcon /> },
      { label: "github", href: "https://github.com/amsultan2010", target: "_blank", icon: <CodeIcon /> },
      { label: "x", href: "https://x.com/amsultan2010", target: "_blank", icon: <ArrowUpRightIcon /> },
      { label: "instagram", href: "https://instagram.com/sultanlearnsml", target: "_blank", icon: <ArrowUpRightIcon /> },
    ],
  ];

  return (
    <div
      ref={sectionRef}
      id="contact"
      data-chapter="contact"
      data-theme="dark"
      className="relative obsidian-chapter rounded-t-[36px] sm:rounded-t-[48px] overflow-hidden pb-28 sm:pb-32"
    >
      {/* Kinetic backdrop behind Glisse Liquid Glass controls */}
      <div
        data-glisse-backdrop=""
        className="pointer-events-none absolute inset-x-0 top-16 flex flex-col gap-3 opacity-[0.075] text-[#efece4]"
      >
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

          <p className="font-serif-body font-light text-[clamp(1.15rem,2vw,1.45rem)] text-[#efece4]/82 max-w-[34rem]">
            chat about tech, ask about me, or let me intern with you
          </p>

          {/* Interactive Glisse Liquid Glass booking panel: tactile Slider + Filled Button */}
          <Glass
            variant="regular"
            style={{ borderRadius: 28, padding: "clamp(1.5rem, 3vw, 2.25rem)", width: "min(30rem, 100%)" }}
            className="flex flex-col items-center gap-5"
          >
            <div className="w-full flex flex-col gap-2.5 text-left">
              <div className="flex items-center justify-between font-sans-display text-[0.9375rem] text-[#efece4]/84">
                <span aria-live="polite">{bookedToast ? "opened cal.com/amsultan2010" : "slide the lens to book"}</span>
                <span className="tabular-nums-strict text-[#efece4]/60">{slideVal}%</span>
              </div>
              <Slider
                aria-label="slide to book a coffee chat on cal.com"
                value={slideVal}
                min={0}
                max={100}
                onValueChange={handleSlide}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button
                variant="filled"
                size="lg"
                tint="#efece4"
                icon={<CalendarIcon />}
                onClick={openCal}
                className="font-sans-display"
                style={{ "--lg-foreground": "#0a0a0c" } as React.CSSProperties}
              >
                book a meeting
              </Button>
              <Button
                variant="glass"
                size="lg"
                icon={<LinkChainIcon />}
                onClick={() => setSheetOpen(true)}
                className="font-sans-display"
              >
                all links
              </Button>
            </div>
          </Glass>
        </div>
      </section>

      {/* Colophon with Glisse Liquid Glass Toolbar */}
      <footer className="relative z-10 pt-8 border-t border-white/12">
        <div className="site-container flex flex-col items-center gap-7">
          <div className="max-w-full overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Toolbar aria-label="elsewhere" items={toolbarItems} />
          </div>

          <nav aria-label="elsewhere text links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-sans-display text-[0.9375rem] text-[#efece4]/78">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="hover:text-white underline-offset-4 hover:underline transition-colors duration-200"
              >
                {item.label}
              </a>
            ))}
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

      {/* Draggable Glisse Liquid Glass Bottom Sheet for quick links */}
      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="abdullah sultan"
        closeButton
      >
        <div className="flex flex-col gap-3 p-4 pb-6">
          {PUBLIC_LINKS.map((link) => (
            <Button
              key={link.label}
              variant={link.primary ? "filled" : "glass"}
              size="lg"
              icon={<ArrowUpRightIcon />}
              onClick={() => {
                if (link.external) {
                  window.open(link.href, "_blank", "noopener,noreferrer");
                } else {
                  window.location.href = link.href;
                }
              }}
              style={{ width: "100%", justifyContent: "space-between" }}
              className="font-sans-display"
            >
              {link.label}
            </Button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
