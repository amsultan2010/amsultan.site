import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Button, Glass } from "glisse";
import { BgField } from "@/components/BgField";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticMarquee } from "@/components/KineticMarquee";
import { WORK_ITEMS, type WorkItem } from "@/data/portfolio";
import { attachSpringTilt, createSpring, stepSpring } from "@/lib/springs";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const THEME_STYLES: Record<
  WorkItem["theme"],
  {
    border: string;
    accentDot: string;
    scrim: string;
  }
> = {
  cycls: {
    border: "border-white/18",
    accentDot: "bg-[#efece4]",
    scrim: "from-black/30 via-black/8 to-transparent",
  },
  fschoolai: {
    border: "border-[#38bdf8]/35",
    accentDot: "bg-[#38bdf8]",
    scrim: "from-black/44 via-black/14 to-transparent",
  },
  crosscode: {
    border: "border-white/24",
    accentDot: "bg-white",
    scrim: "from-black/32 via-black/8 to-transparent",
  },
  downforce: {
    border: "border-[#c6de41]/40",
    accentDot: "bg-[#c6de41]",
    scrim: "from-black/40 via-black/12 to-transparent",
  },
};

export function WorkCinemaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const activeNameRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const cards = [...root.querySelectorAll<HTMLElement>("[data-work-tilt]")];
    const cleanups = cards.map((el) =>
      attachSpringTilt(el, {
        maxTilt: 2.1,
        maxShift: 4,
        hoverScale: 1.008,
        pressScale: 0.99,
        perspective: 1400,
        omega: 20,
        zeta: 0.72,
      }),
    );
    return () => cleanups.forEach((fn) => fn());
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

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

      mm.add("(min-width: 961px) and (prefers-reduced-motion: no-preference)", () => {
        const pin = pinRef.current;
        const track = trackRef.current;
        const rail = railRef.current;
        if (!pin || !track || !rail) return;

        const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        let lastIdx = 0;

        // Auto-sleeping damped harmonic spring for elastic horizontal velocity lean
        const skewSpring = createSpring(0, 18, 0.56);
        let skewRaf = 0;
        let skewLastT = 0;
        const stepSkew = (now: number) => {
          const dt = Math.min(0.032, Math.max(0.001, (now - skewLastT) / 1000));
          skewLastT = now;
          const moving = stepSpring(skewSpring, dt);
          rail.style.transform = Math.abs(skewSpring.x) < 0.01 ? "" : `skewX(${skewSpring.x.toFixed(3)}deg)`;
          if (moving) {
            skewRaf = requestAnimationFrame(stepSkew);
          } else {
            skewRaf = 0;
          }
        };
        const setSkewTarget = (deg: number) => {
          skewSpring.target = deg;
          if (!skewRaf) {
            skewLastT = performance.now();
            skewRaf = requestAnimationFrame(stepSkew);
          }
        };

        gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${Math.max(1500, getDistance() * 1.45)}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (fillRef.current) {
                fillRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress).toFixed(4)})`;
              }
              const idx = Math.min(WORK_ITEMS.length - 1, Math.round(self.progress * (WORK_ITEMS.length - 1)));
              if (idx !== lastIdx) {
                lastIdx = idx;
                if (activeNameRef.current) activeNameRef.current.textContent = WORK_ITEMS[idx]?.name ?? "";
              }
              const vel = gsap.utils.clamp(-2.6, 2.6, self.getVelocity() / -650);
              setSkewTarget(vel);
            },
            onScrubComplete: () => setSkewTarget(0),
            onLeave: () => setSkewTarget(0),
            onLeaveBack: () => setSkewTarget(0),
          },
        });

        return () => {
          cancelAnimationFrame(skewRaf);
          rail.style.transform = "";
        };
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      data-chapter="work"
      data-theme="dark"
      aria-labelledby="work-heading"
      className="relative obsidian-chapter rounded-t-[26px] overflow-hidden"
    >
      {/* Crisp white waves & geometric shapes flowing across the dark Work chapter */}
      <BgField theme="dark" local />

      <div
        className="pointer-events-none absolute inset-x-0 top-24 opacity-[0.10] text-[#efece4] z-[1]"
      >
        <KineticMarquee
          words={["work", "shipped", "cycls", "fschoolai", "crosscode", "downforce"]}
          direction="left"
          speed={24}
        />
      </div>

      <div ref={pinRef} className="relative z-10 lg:min-h-[100dvh] flex flex-col justify-center py-12 lg:py-12 gap-5 lg:gap-8">
        <div className="site-container flex flex-col gap-3 sm:gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
            <h2 id="work-heading" data-work-heading className="section-heading text-[#efece4]">
              work and projects
            </h2>

            <span className="lg:hidden font-sans-display text-[0.82rem] font-medium text-[#efece4]/60">
              swipe →
            </span>

            <div className="hidden lg:flex items-center gap-4" aria-hidden="true">
              <span
                ref={activeNameRef}
                className="font-sans-display text-[0.9375rem] font-medium text-[#efece4]/76 tabular-nums-strict"
              >
                {WORK_ITEMS[0]?.name}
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
            <div ref={railRef} className="flex flex-row gap-[inherit] w-max">
              {WORK_ITEMS.map((item) => {
                const s = THEME_STYLES[item.theme];
                return (
                  <div key={item.id} data-hcard className="shrink-0" style={{ contain: "layout paint" }}>
                    <article
                      id={item.id}
                      data-work-tilt
                      className={`work-stage-card relative flex flex-col justify-end border ${s.border} bg-[#0d0d10] shadow-[0_14px_32px_rgba(0,0,0,0.34)]`}
                    >
                      {/* Full-bleed edge-to-edge preview artwork extending completely behind the Liquid Glass panel */}
                      <img
                        data-hmedia
                        decoding="async"
                        src={item.image}
                        width={1024}
                        height={512}
                        alt={item.imageAlt}
                        className="absolute inset-0 size-full object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${s.scrim}`}
                      />

                      {/* Spacer keeps the upper artwork open and unobstructed */}
                      <div aria-hidden="true" className="min-h-[9.5rem] sm:min-h-[14.5rem]" />

                      {/* Crystal-clear Glisse Liquid Glass floating cluster (unstacked controls, real rim refraction) */}
                      <div
                        data-theme="dark"
                        className="relative mx-2.5 sm:mx-5 mb-2.5 sm:mb-5 z-10 flex flex-col gap-2 sm:gap-2.5"
                      >
                        <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                          <Glass
                            variant="clear"
                            style={
                              {
                                borderRadius: 20,
                                padding: "8px 14px 8px 10px",
                                "--lg-glass-clear": "rgb(14 14 18 / 0.16)",
                                "--lg-blur": "1.5px",
                                "--lg-saturate": 1.9,
                                "--lg-glass-bend": 1.75,
                                "--lg-glass-dispersion": 0,
                                "--lg-rim-shine": 1,
                              } as React.CSSProperties
                            }
                            className="flex items-center gap-2.5 sm:gap-3 min-w-0 max-w-full"
                          >
                            <img
                              src={item.icon}
                              alt=""
                              width={56}
                              height={56}
                              className="size-8 sm:size-11 rounded-[9px] sm:rounded-[11px] object-cover border border-white/25 shrink-0"
                            />
                            <div className="min-w-0">
                              <h3 className="font-sans-display font-semibold text-[1.08rem] sm:text-[1.55rem] leading-[1.1] tracking-[-0.03em] text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.55)] truncate">
                                <a
                                  href={item.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:underline underline-offset-4"
                                >
                                  {item.name}
                                </a>
                              </h3>
                              <p className="font-serif-body text-[0.72rem] sm:text-[0.9rem] text-[#efece4]/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)] truncate">
                                {item.role}
                              </p>
                            </div>
                          </Glass>

                          <Button
                            variant="glass"
                            size="md"
                            icon={<ArrowUpRightIcon />}
                            onClick={() => window.open(item.href, "_blank", "noopener,noreferrer")}
                            aria-label={`visit ${item.name}`}
                            style={
                              {
                                "--lg-field-glass": "rgb(14 14 18 / 0.20)",
                                "--lg-field-glass-active": "rgb(14 14 18 / 0.34)",
                                "--lg-blur": "1.5px",
                                "--lg-saturate": 1.9,
                                "--lg-glass-bend": 1.75,
                                "--lg-glass-dispersion": 0,
                                "--lg-rim-shine": 1,
                              } as React.CSSProperties
                            }
                            className="font-sans-display shrink-0"
                          >
                            visit
                          </Button>
                        </div>

                        <div data-glisse-refraction="off" className="w-full sm:max-w-[43rem]">
                          <Glass
                            variant="clear"
                            style={
                              {
                                borderRadius: 20,
                                padding: "clamp(0.75rem, 1.4vw, 0.95rem) clamp(0.95rem, 1.8vw, 1.25rem)",
                                "--lg-glass-clear": "rgb(14 14 18 / 0.20)",
                                "--lg-blur": "2px",
                                "--lg-saturate": 1.85,
                                "--lg-rim-shine": 1,
                              } as React.CSSProperties
                            }
                          >
                            <ul className="flex flex-col gap-1 sm:gap-1.5 font-serif-body text-[0.84rem] sm:text-[0.94rem] leading-[1.36] sm:leading-[1.4] text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
                              {item.points.map((pt, idx) => (
                                <li key={idx} className="flex items-baseline gap-2.5">
                                  <span
                                    className={`size-1.5 rounded-full shrink-0 translate-y-[-2px] ${s.accentDot}`}
                                    aria-hidden="true"
                                  />
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </Glass>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
