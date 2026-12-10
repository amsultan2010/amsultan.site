import { useRef } from "react";
import { Glass } from "glisse";
import { BgField } from "@/components/BgField";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticCopy } from "@/components/KineticNumber";
import { WORK_ITEMS, type WorkItem } from "@/data/portfolio";
import { animateKineticNumbers } from "@/lib/kinetic";
import { gsap, SplitText, useGSAP } from "@/lib/motion";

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
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const activeNameRef = useRef<HTMLSpanElement>(null);
  const activeIdxRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = root.querySelector<HTMLElement>("[data-work-heading]");
        const rule = root.querySelector<HTMLElement>("[data-work-rule]");
        let split: SplitText | null = null;
        if (heading) {
          split = SplitText.create(heading, { type: "words", mask: "words" });
          gsap.from(split.words, {
            yPercent: 108,
            opacity: 0,
            duration: 0.66,
            stagger: 0.055,
            ease: "editorial",
            scrollTrigger: { trigger: heading, start: "top 88%", once: true },
          });
        }
        if (rule) {
          gsap.fromTo(
            rule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.78,
              ease: "editorial",
              scrollTrigger: { trigger: rule, start: "top 88%", once: true },
            },
          );
        }
        return () => split?.revert();
      });

      mm.add("(min-width: 961px) and (prefers-reduced-motion: no-preference)", () => {
        const stageWrap = stageWrapRef.current;
        const track = trackRef.current;
        if (!stageWrap || !track) return;

        const cards = [...track.querySelectorAll<HTMLElement>("[data-hcard]")];
        const skewTo = gsap.quickTo(cards, "skewX", { duration: 0.36, ease: "power3.out" });
        const clampSkew = gsap.utils.clamp(-2.2, 2.2);

        const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const syncStageHeight = () => {
          const dist = getDistance();
          stageWrap.style.height = `${window.innerHeight + Math.max(1400, Math.round(dist * 1.48))}px`;
        };

        syncStageHeight();
        let lastIdx = 0;

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: stageWrap,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
            invalidateOnRefresh: true,
            onRefreshInit: syncStageHeight,
            onUpdate: (self) => {
              if (fillRef.current) {
                fillRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress).toFixed(4)})`;
              }
              skewTo(clampSkew(self.getVelocity() / -1350));

              const idx = Math.min(WORK_ITEMS.length - 1, Math.round(self.progress * (WORK_ITEMS.length - 1)));
              if (idx !== lastIdx) {
                const dir = idx > lastIdx ? 1 : -1;
                lastIdx = idx;
                if (activeNameRef.current) {
                  activeNameRef.current.textContent = WORK_ITEMS[idx]?.name ?? "";
                  gsap.fromTo(
                    activeNameRef.current,
                    { yPercent: dir * 70, opacity: 0 },
                    { yPercent: 0, opacity: 1, duration: 0.3, ease: "editorial", overwrite: "auto" },
                  );
                }
                if (activeIdxRef.current) {
                  activeIdxRef.current.textContent = String(idx + 1);
                  gsap.fromTo(
                    activeIdxRef.current,
                    { yPercent: dir * 70, opacity: 0 },
                    { yPercent: 0, opacity: 1, duration: 0.3, ease: "editorial", overwrite: "auto" },
                  );
                }
              }
            },
            onScrubComplete: () => {
              skewTo(0);
            },
          },
        });

        // Layered 3D depth inside each horizontal stage card synced 1:1 with containerAnimation
        cards.forEach((card) => {
          const shell = card.querySelector<HTMLElement>("[data-hcard-shell]");
          const media = card.querySelector<HTMLElement>("[data-hmedia]");
          const glassCluster = card.querySelector<HTMLElement>("[data-hglass]");

          // 1. Background artwork camera pan inside frame (scale 1.18 ensures zero edge gap)
          if (media) {
            gsap.fromTo(
              media,
              { xPercent: -7.5, scale: 1.18 },
              {
                xPercent: 7.5,
                scale: 1.18,
                ease: "none",
                force3D: true,
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: tween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              },
            );
          }

          // 2. Floating Liquid Glass info cluster glides ahead of background for true 3D separation
          if (glassCluster) {
            gsap.fromTo(
              glassCluster,
              { x: 34 },
              {
                x: -34,
                ease: "none",
                force3D: true,
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: tween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              },
            );
          }

          // 3. Subtle sculptural perspective focus (rises to 1.0 & 0deg at center stage)
          if (shell) {
            const focusTl = gsap.timeline({
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            });
            focusTl
              .fromTo(
                shell,
                { scale: 0.945, rotateY: 3.2 },
                { scale: 1, rotateY: 0, ease: "none", duration: 0.5, force3D: true },
              )
              .to(shell, { scale: 0.945, rotateY: -3.2, ease: "none", duration: 0.5, force3D: true });
          }
        });

        // Animate first card numbers on vertical entry, subsequent cards as they glide into view
        if (cards[0]) {
          animateKineticNumbers(cards[0], { trigger: stageWrap, start: "top 75%", duration: 0.95 });
        }
        cards.slice(1).forEach((card) => {
          animateKineticNumbers(card, {
            trigger: card,
            start: "left 80%",
            containerAnimation: tween,
            duration: 0.95,
          });
        });

        return () => {
          tween.kill();
          stageWrap.style.height = "";
          gsap.set(track, { clearProps: "transform" });
          gsap.set(cards, { clearProps: "transform" });
        };
      });

      mm.add("(max-width: 960px) and (prefers-reduced-motion: no-preference)", () => {
        animateKineticNumbers(root, { duration: 0.95, start: "top 90%" });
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
      className="relative obsidian-chapter rounded-t-[26px] overflow-x-clip"
    >
      {/* Multi-layer GPU parallax dark waves & geometric shapes */}
      <BgField theme="dark" local />

      <div ref={stageWrapRef} className="relative z-10">
        <div className="lg:sticky lg:top-0 lg:h-[100dvh] flex flex-col justify-center py-12 lg:py-10 gap-5 lg:gap-7">
          <div className="site-container flex flex-col gap-3 sm:gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
              <h2 id="work-heading" data-work-heading className="section-heading text-[#efece4]">
                work and projects
              </h2>

              <span className="lg:hidden font-sans-display text-[0.9rem] font-medium text-[#efece4]/65">
                swipe →
              </span>

              <div className="hidden lg:flex items-center gap-4" aria-hidden="true">
                <span className="inline-flex items-baseline gap-1 font-sans-display text-[0.95rem] font-medium text-[#efece4]/60 tabular-nums-strict overflow-hidden">
                  <span ref={activeIdxRef} className="inline-block text-[#efece4] font-semibold">
                    1
                  </span>
                  <span>/ {WORK_ITEMS.length}</span>
                </span>
                <span className="overflow-hidden inline-block">
                  <span
                    ref={activeNameRef}
                    className="inline-block font-sans-display text-[1rem] font-medium text-[#efece4]/86 tabular-nums-strict"
                  >
                    {WORK_ITEMS[0]?.name}
                  </span>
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

          <div className="hscroll-viewport" data-glisse-refraction="off">
            <div ref={trackRef} className="hscroll-track">
              {WORK_ITEMS.map((item) => {
                const s = THEME_STYLES[item.theme];
                return (
                  <div
                    key={item.id}
                    data-hcard
                    className="shrink-0"
                    style={{ perspective: "1400px" }}
                  >
                    <article
                      id={item.id}
                      data-hcard-shell
                      className={`group work-stage-card relative flex flex-col justify-end border ${s.border} bg-[#0d0d10] shadow-[0_18px_42px_rgba(0,0,0,0.42)] will-change-transform`}
                    >
                      {/* Full-bleed edge-to-edge preview artwork panning smoothly inside the frame */}
                      <img
                        data-hmedia
                        loading="lazy"
                        decoding="async"
                        src={item.image}
                        width={1024}
                        height={512}
                        alt={item.imageAlt}
                        className="absolute inset-0 size-full object-cover object-top will-change-transform"
                      />
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${s.scrim}`}
                      />

                      {/* Spacer keeps the upper artwork open and unobstructed */}
                      <div aria-hidden="true" className="min-h-[9.5rem] sm:min-h-[14.5rem]" />

                      {/* Crystal-clear Glisse Liquid Glass floating cluster with foreground parallax */}
                      <div
                        data-hglass
                        data-theme="dark"
                        className="relative mx-2.5 sm:mx-5 mb-2.5 sm:mb-5 z-10 flex flex-col gap-2.5 sm:gap-3 will-change-transform"
                      >
                        <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                          <Glass
                            variant="clear"
                            style={
                              {
                                borderRadius: 20,
                                padding: "10px 16px 10px 12px",
                                "--lg-glass-clear": "rgb(14 14 18 / 0.18)",
                                "--lg-blur": "1.25px",
                                "--lg-saturate": 1.9,
                                "--lg-rim-shine": 1,
                              } as React.CSSProperties
                            }
                            className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 max-w-full"
                          >
                            <img
                              loading="lazy"
                              src={item.icon}
                              alt=""
                              width={56}
                              height={56}
                              className="size-9 sm:size-12 rounded-[10px] sm:rounded-[12px] object-cover border border-white/25 shrink-0"
                            />
                            <div className="min-w-0">
                              <h3 className="font-sans-display font-semibold text-[1.18rem] sm:text-[1.68rem] leading-[1.1] tracking-[-0.03em] text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.55)] truncate">
                                <a
                                  href={item.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  translate="no"
                                  className="hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-sm"
                                >
                                  {item.name}
                                </a>
                              </h3>
                              <p className="font-serif-body text-[0.86rem] sm:text-[1.02rem] text-[#efece4]/92 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)] truncate">
                                {item.role}
                              </p>
                            </div>
                          </Glass>

                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`visit ${item.name}`}
                            className="group/btn shrink-0 rounded-full outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d10]"
                          >
                            <Glass
                              variant="clear"
                              interactive
                              style={
                                {
                                  borderRadius: 999,
                                  padding: "11px 20px",
                                  "--lg-glass-clear": "rgb(14 14 18 / 0.24)",
                                  "--lg-glass-clear-active": "rgb(14 14 18 / 0.38)",
                                  "--lg-blur": "1.25px",
                                  "--lg-saturate": 1.9,
                                  "--lg-rim-shine": 1,
                                } as React.CSSProperties
                              }
                              className="inline-flex items-center gap-2 font-sans-display font-semibold text-[1rem] sm:text-[1.06rem] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.55)]"
                            >
                              <span>visit</span>
                              <span className="size-4 inline-flex items-center justify-center transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
                                <ArrowUpRightIcon />
                              </span>
                            </Glass>
                          </a>
                        </div>

                        <div className="w-full sm:max-w-[46rem]">
                          <Glass
                            variant="clear"
                            style={
                              {
                                borderRadius: 20,
                                padding: "clamp(0.85rem, 1.6vw, 1.1rem) clamp(1.05rem, 2vw, 1.4rem)",
                                "--lg-glass-clear": "rgb(14 14 18 / 0.20)",
                                "--lg-blur": "2px",
                                "--lg-saturate": 1.85,
                                "--lg-rim-shine": 1,
                              } as React.CSSProperties
                            }
                          >
                            <ul className="flex flex-col gap-1.5 sm:gap-2 font-serif-body text-[0.96rem] sm:text-[1.08rem] leading-[1.4] sm:leading-[1.44] text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
                              {item.points.map((pt, idx) => (
                                <li key={idx} className="flex items-baseline gap-2.5">
                                  <span
                                    className={`size-1.5 rounded-full shrink-0 translate-y-[-2px] ${s.accentDot}`}
                                    aria-hidden="true"
                                  />
                                  <span>
                                    <KineticCopy text={pt} numberClassName="font-sans-display font-semibold text-white" />
                                  </span>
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
