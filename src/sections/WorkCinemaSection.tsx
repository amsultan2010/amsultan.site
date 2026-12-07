import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { GlassActionButton, GlassCard } from "@/components/liquid-glass";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticMarquee } from "@/components/KineticMarquee";
import { WORK_ITEMS, type WorkItem } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const THEME_STYLES: Record<
  WorkItem["theme"],
  {
    cardBg: string;
    text: string;
    muted: string;
    bullet: string;
    glassTheme: "dark" | "light";
    glassTint: number;
    btnClass: string;
  }
> = {
  cycls: {
    cardBg: "bg-[#0d0d10] border border-white/15",
    text: "text-[#efece4]",
    muted: "text-[#efece4]/72",
    bullet: "bg-[#efece4]/55",
    glassTheme: "dark",
    glassTint: 0.54,
    btnClass: "bg-white text-[#0a0a0c]",
  },
  fschoolai: {
    cardBg: "bg-[#0a689f] border border-white/20",
    text: "text-white",
    muted: "text-white/84",
    bullet: "bg-white/75",
    glassTheme: "dark",
    glassTint: 0.42,
    btnClass: "bg-white text-[#0a689f]",
  },
  crosscode: {
    cardBg: "bg-[#efece4] border border-[#0f0f0e]/20",
    text: "text-[#0f0f0e]",
    muted: "text-[#444340]",
    bullet: "bg-[#0f0f0e]/60",
    glassTheme: "light",
    glassTint: 0.68,
    btnClass: "bg-[#0f0f0e] text-[#efece4]",
  },
  downforce: {
    cardBg: "bg-[#c6de41] border border-[#11343c]/25",
    text: "text-[#11343c]",
    muted: "text-[#11343c]/85",
    bullet: "bg-[#11343c]/70",
    glassTheme: "light",
    glassTint: 0.56,
    btnClass: "bg-[#11343c] text-[#c6de41]",
  },
};

export function WorkCinemaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Split heading reveal
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = sectionRef.current?.querySelector<HTMLElement>("[data-work-heading]");
        const rule = sectionRef.current?.querySelector<HTMLElement>("[data-work-rule]");
        let split: SplitText | null = null;
        if (heading) {
          split = new SplitText(heading, { type: "words", mask: "words" });
          gsap.from(split.words, {
            yPercent: 108,
            opacity: 0,
            duration: 0.6,
            stagger: 0.055,
            ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 88%", once: true },
          });
        }
        if (rule) {
          gsap.fromTo(
            rule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.7,
              ease: "power3.out",
              scrollTrigger: { trigger: rule, start: "top 88%", once: true },
            },
          );
        }
        return () => split?.revert();
      });

      // Desktop pinned horizontal cinema with velocity skew & counter-parallax media
      mm.add("(min-width: 961px) and (prefers-reduced-motion: no-preference)", () => {
        const pin = pinRef.current;
        const track = trackRef.current;
        if (!pin || !track) return;

        const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const skewTo = gsap.quickTo(track, "skewX", { duration: 0.3, ease: "power3.out" });

        const horizontalTween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${Math.max(1200, getDistance() * 1.15)}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (fillRef.current) {
                fillRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress).toFixed(4)})`;
              }
              const idx = Math.min(WORK_ITEMS.length - 1, Math.round(self.progress * (WORK_ITEMS.length - 1)));
              setActiveIndex(idx);
              const vel = gsap.utils.clamp(-3.5, 3.5, self.getVelocity() / -420);
              skewTo(vel);
            },
            onScrubComplete: () => skewTo(0),
            onLeave: () => skewTo(0),
            onLeaveBack: () => skewTo(0),
          },
        });

        const cards = gsap.utils.toArray<HTMLElement>("[data-hcard]");
        cards.forEach((card) => {
          const media = card.querySelector<HTMLElement>("[data-hmedia]");
          if (!media) return;
          gsap.fromTo(
            media,
            { xPercent: -5, scale: 1.12 },
            {
              xPercent: 5,
              scale: 1.12,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: card,
                containerAnimation: horizontalTween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      data-chapter="work"
      data-chapter-theme="dark"
      aria-labelledby="work-heading"
      className="relative obsidian-chapter rounded-t-[36px] sm:rounded-t-[48px] overflow-hidden"
    >
      {/* Kinetic background typography streaming behind the cinema */}
      <div className="pointer-events-none absolute inset-x-0 top-24 opacity-[0.06] text-[#efece4]">
        <KineticMarquee
          words={["work", "shipped", "cycls", "fschoolai", "crosscode", "downforce"]}
          direction="left"
          speed={24}
        />
      </div>

      <div ref={pinRef} className="relative min-h-[100dvh] flex flex-col justify-center py-16 lg:py-12 gap-8">
        <div className="site-container flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="work-heading" data-work-heading className="section-heading text-[#efece4]">
              work and projects
            </h2>

            <div className="hidden lg:flex items-center gap-4" aria-hidden="true">
              <span className="font-sans-display text-[0.9375rem] font-medium text-[#efece4]/70 tabular-nums-strict">
                {WORK_ITEMS[activeIndex]?.name}
              </span>
              <span className="w-36 h-[3px] rounded-full bg-white/15 overflow-hidden block">
                <span
                  ref={fillRef}
                  className="block size-full bg-[#efece4] origin-left"
                  style={{ transform: "scaleX(0.08)" }}
                />
              </span>
            </div>
          </div>

          <span data-work-rule className="section-rule bg-white/18" aria-hidden="true" />
        </div>

        <div className="hscroll-viewport">
          <div ref={trackRef} className="hscroll-track">
            {WORK_ITEMS.map((item) => {
              const s = THEME_STYLES[item.theme];
              return (
                <article
                  key={item.id}
                  id={item.id}
                  data-hcard
                  className={`work-stage-card ${s.cardBg} shadow-[0_28px_80px_rgba(0,0,0,0.45)]`}
                >
                  {/* Full-bleed parallax preview media */}
                  <div className="relative min-h-[16rem] sm:min-h-[21rem] overflow-hidden">
                    <img
                      data-hmedia
                      loading="lazy"
                      decoding="async"
                      src={item.image}
                      width={1024}
                      height={512}
                      alt={item.imageAlt}
                      className="size-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15"
                    />
                  </div>

                  {/* Liquid Glass overlapping body panel bending the project media */}
                  <div
                    data-chapter-theme={s.glassTheme}
                    className="relative -mt-12 mx-3 sm:mx-5 mb-4 sm:mb-5 z-10"
                  >
                    <GlassCard
                      live
                      blur={7}
                      tint={s.glassTint}
                      className="rounded-[22px] p-5 sm:p-7 flex flex-col gap-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={item.icon}
                            alt=""
                            width={56}
                            height={56}
                            className="size-11 sm:size-12 rounded-[12px] object-cover border border-current/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <h3
                              className={`font-sans-display font-semibold text-[1.4rem] sm:text-[1.75rem] leading-[1.12] tracking-[-0.03em] ${s.text}`}
                            >
                              <a
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline underline-offset-4"
                              >
                                {item.name}
                              </a>
                            </h3>
                            <p className={`font-serif-body text-[0.9375rem] ${s.muted}`}>{item.role}</p>
                          </div>
                        </div>

                        <GlassActionButton
                          material="tinted"
                          size="sm"
                          className={`font-sans-display ${s.btnClass}`}
                          pendingLabel="opening"
                          successLabel="opened"
                          resetAfter={1800}
                          icon={<ArrowUpRightIcon className="size-3.5" />}
                          onAction={async () => {
                            window.open(item.href, "_blank", "noopener,noreferrer");
                            await new Promise((r) => setTimeout(r, 320));
                          }}
                          aria-label={`visit ${item.name}`}
                        >
                          visit
                        </GlassActionButton>
                      </div>

                      <ul className={`flex flex-col gap-2 font-serif-body text-[1rem] sm:text-[1.08rem] leading-[1.48] ${s.text}`}>
                        {item.points.map((pt, idx) => (
                          <li key={idx} className="flex items-baseline gap-2.5">
                            <span className={`size-1.5 rounded-full shrink-0 translate-y-[-2px] ${s.bullet}`} aria-hidden="true" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </GlassCard>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
