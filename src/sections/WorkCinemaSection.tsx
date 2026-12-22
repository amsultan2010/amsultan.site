import { useCallback, useEffect, useRef } from "react";
import { BgField } from "@/components/BgField";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticCopy } from "@/components/KineticNumber";
import { WORK_ITEMS } from "@/data/portfolio";
import { gsap, SplitText, useGSAP } from "@/lib/motion";
import { smoothScrollTo } from "@/lib/smoothScroll";

export function WorkCinemaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const activeNameRef = useRef<HTMLSpanElement>(null);
  const activeIdxRef = useRef<HTMLSpanElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const activeIndexRef = useRef(0);
  const inViewRef = useRef(false);
  const scrollingRef = useRef(false);
  const segBtnsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const syncSegHighlight = useCallback((idx: number) => {
    segBtnsRef.current.forEach((btn, i) => {
      if (!btn) return;
      const active = i === idx;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("bg-[#efece4]", active);
      btn.classList.toggle("text-[#0a0a0c]", active);
      btn.classList.toggle("text-[#efece4]", !active);
    });
  }, []);

  const reducedMotionRef = useRef(false);
  const isDesktopRef = useRef(true);

  const syncVideos = useCallback(() => {
    const reduced = reducedMotionRef.current;
    const isDesktop = isDesktopRef.current;
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      const item = WORK_ITEMS[idx];
      // Unload hardware H.264/HEVC decoder surface completely when section is out of view (saves 100+ MB VRAM/RAM)
      if (!inViewRef.current) {
        if (!vid.paused) vid.pause();
        if (vid.getAttribute("src")) {
          vid.removeAttribute("src");
          vid.load();
        }
        return;
      }

      // Pause decoding while actively scrubbing; resume after scroll settles
      const shouldPlay =
        !reduced &&
        !scrollingRef.current &&
        (!isDesktop || idx === activeIndexRef.current);

      if (shouldPlay) {
        if (item?.video && !vid.getAttribute("src")) {
          vid.src = item.video;
        }
        if (vid.paused) {
          vid.play().catch(() => {});
        }
      } else if (!vid.paused) {
        vid.pause();
      }
    });
  }, []);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mqDesktop = window.matchMedia("(min-width: 961px)");
    isDesktopRef.current = mqDesktop.matches;
    const onMq = () => {
      isDesktopRef.current = mqDesktop.matches;
      syncVideos();
    };
    mqDesktop.addEventListener("change", onMq);

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return () => mqDesktop.removeEventListener("change", onMq);
    }
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? false;
        // Promote cards & track onto GPU layers ONLY while #work is in view (0 MB VRAM offscreen, 0 RasterTasks on scrub!)
        const wc = inViewRef.current ? "transform" : "auto";
        if (trackRef.current) trackRef.current.style.willChange = wc;
        cardRefs.current.forEach((c) => {
          if (c) c.style.willChange = wc;
        });
        syncVideos();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    return () => {
      mqDesktop.removeEventListener("change", onMq);
      io.disconnect();
    };
  }, [syncVideos]);

  const jumpToCard = useCallback((idx: number) => {
    const stageWrap = stageWrapRef.current;
    if (!stageWrap) return;
    const isDesktop = window.matchMedia("(min-width: 961px)").matches;
    if (!isDesktop) {
      cardRefs.current[idx]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      return;
    }
    const rect = stageWrap.getBoundingClientRect();
    const startY = window.scrollY + rect.top;
    const scrollSpan = Math.max(1, stageWrap.offsetHeight - window.innerHeight);
    const ratio = WORK_ITEMS.length > 1 ? idx / (WORK_ITEMS.length - 1) : 0;
    smoothScrollTo(startY + ratio * scrollSpan, 0);
  }, []);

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
            yPercent: 112,
            rotateX: -65,
            opacity: 0,
            duration: 0.72,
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

        let totalDist = 0;
        let cardCenters: number[] = [];

        const measure = () => {
          totalDist = Math.max(0, track.scrollWidth - window.innerWidth);
          stageWrap.style.height = `${window.innerHeight + Math.max(1500, Math.round(totalDist * 1.42))}px`;
          cardCenters = cardRefs.current.map((card) => {
            if (!card) return 0;
            return card.offsetLeft + card.offsetWidth * 0.5;
          });
        };

        const apply3DArc = (progress: number) => {
          const translateX = -progress * totalDist;
          const vw = window.innerWidth;
          const viewCenter = vw * 0.5;

          for (let i = 0; i < cardRefs.current.length; i++) {
            const card = cardRefs.current[i];
            if (!card) continue;
            const screenCenter = cardCenters[i] + translateX;
            const norm = Math.max(-1.4, Math.min(1.4, (screenCenter - viewCenter) / Math.max(1, vw * 0.62)));
            const rotY = -norm * 14;
            const scale = 1 - Math.abs(norm) * 0.065;
            card.style.transform = `perspective(1400px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          }

          if (watermarkRef.current) {
            watermarkRef.current.style.transform = `translate3d(${(-progress * 180).toFixed(1)}px, 0, 0)`;
          }
        };

        measure();
        apply3DArc(0);
        let lastIdx = 0;

        const tween = gsap.to(track, {
          x: () => -totalDist,
          ease: "none",
          force3D: "auto",
          scrollTrigger: {
            trigger: stageWrap,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onRefreshInit: measure,
            onUpdate: (self) => {
              if (!scrollingRef.current) {
                scrollingRef.current = true;
                syncVideos();
              }

              apply3DArc(self.progress);

              if (fillRef.current) {
                fillRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress).toFixed(4)})`;
              }

              const idx = Math.min(
                WORK_ITEMS.length - 1,
                Math.round(self.progress * (WORK_ITEMS.length - 1)),
              );
              if (idx !== lastIdx) {
                lastIdx = idx;
                activeIndexRef.current = idx;
                syncSegHighlight(idx);
                if (activeNameRef.current) {
                  activeNameRef.current.textContent = WORK_ITEMS[idx]?.name ?? "";
                }
                if (activeIdxRef.current) {
                  activeIdxRef.current.textContent = String(idx + 1);
                }
              }
            },
            onScrubComplete: () => {
              scrollingRef.current = false;
              syncVideos();
            },
          },
        });

        return () => {
          tween.kill();
          stageWrap.style.height = "";
          gsap.set(track, { clearProps: "transform" });
          cardRefs.current.forEach((c) => {
            if (c) c.style.transform = "";
          });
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
      className="relative obsidian-chapter rounded-t-[26px] overflow-x-clip"
    >
      <div ref={stageWrapRef} className="relative z-10">
        <div className="relative lg:sticky lg:top-0 lg:h-[100dvh] rounded-t-[26px] overflow-clip flex flex-col justify-start pt-8 pb-10 sm:pt-10 lg:pt-8 lg:pb-6 gap-4 sm:gap-5 lg:gap-6">
          <BgField theme="dark" local pinned />

          {/* Kinetic oversized background watermark gliding in parallax */}
          <div
            ref={watermarkRef}
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute -bottom-10 left-8 z-0 select-none whitespace-nowrap font-sans-display font-semibold text-[clamp(8rem,18vw,16rem)] leading-none tracking-[-0.06em] text-[#efece4]/[0.04]"
          >
            shipped work and projects
          </div>

          <div className="site-container flex flex-col gap-3 sm:gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
              <h2 id="work-heading" data-work-heading className="section-heading text-[#efece4]">
                work and projects
              </h2>

              <span className="lg:hidden font-sans-display type-sm font-medium text-[#b8b4aa]">
                swipe →
              </span>

              <div className="hidden lg:flex items-center gap-4">
                <div
                  role="group"
                  aria-label="jump to project"
                  className="inline-flex items-center rounded-full bg-[#131318] border border-white/16 p-1 gap-0.5"
                >
                  {WORK_ITEMS.map((item, idx) => (
                    <button
                      key={item.id}
                      ref={(el) => {
                        segBtnsRef.current[idx] = el;
                      }}
                      type="button"
                      aria-pressed={idx === 0}
                      onClick={() => jumpToCard(idx)}
                      className={`press-tactile cursor-pointer rounded-full px-3.5 py-1 font-sans-display type-sm font-medium transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        idx === 0 ? "bg-[#efece4] text-[#0a0a0c]" : "text-[#efece4] hover:bg-white/10"
                      }`}
                    >
                      {item.id === "downforce" ? "downforce" : item.name}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3" style={{ contain: "layout style" }} aria-hidden="true">
                  <span className="inline-flex items-baseline gap-1 font-sans-display type-sm font-medium text-[#b8b4aa] tabular-nums-strict">
                    <span ref={activeIdxRef} className="inline-block text-[#efece4] font-semibold">
                      1
                    </span>
                    <span>/ {WORK_ITEMS.length}</span>
                  </span>
                  <span
                    ref={activeNameRef}
                    className="inline-block font-sans-display type-sm font-medium text-[#efece4] min-w-[7rem]"
                  >
                    {WORK_ITEMS[0]?.name}
                  </span>
                  <span className="w-28 h-[3px] rounded-full bg-white/16 overflow-hidden block">
                    <span
                      ref={fillRef}
                      className="block size-full bg-[#efece4] origin-left"
                      style={{ transform: "scaleX(0.08)" }}
                    />
                  </span>
                </div>
              </div>
            </div>

            <span data-work-rule className="section-rule bg-white/18" aria-hidden="true" />
          </div>

          <div className="relative z-10 hscroll-viewport" data-glisse-refraction="off">
            <div ref={trackRef} className="hscroll-track">
              {WORK_ITEMS.map((item, idx) => (
                <div key={item.id} className="shrink-0 flex">
                  <article
                    id={item.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className="group work-stage-card relative flex flex-col justify-between border border-white/20 bg-[#131318] shadow-[0_14px_30px_rgba(0,0,0,0.44)]"
                  >
                      {/* Upper live .mp4 video demo (src lazily attached only while in view) */}
                      <div className="relative flex-1 min-h-[12rem] sm:min-h-[16rem] overflow-hidden bg-[#0a0a0c]">
                        <video
                          ref={(el) => {
                            videoRefs.current[idx] = el;
                          }}
                          poster={item.image}
                          muted
                          loop
                          playsInline
                          preload="none"
                          aria-label={item.imageAlt}
                          className="absolute inset-0 size-full object-cover object-top"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#131318] via-[#131318]/40 to-transparent"
                        />
                      </div>

                      {/* Flush solid Obsidian editorial dock (zero nested card borders, 16:1 contrast) */}
                      <div className="relative z-10 bg-[#131318] border-t border-white/14 px-5 py-4 sm:px-7 sm:py-5 flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              loading="lazy"
                              src={item.icon}
                              alt=""
                              width={48}
                              height={48}
                              className="size-11 sm:size-12 rounded-[12px] object-cover border border-white/20 shrink-0"
                            />
                            <div className="min-w-0">
                              <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#efece4] truncate">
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
                              <p className="font-serif-body type-sm text-[#b8b4aa] truncate">
                                {item.role}
                              </p>
                            </div>
                          </div>

                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`visit ${item.name}`}
                            className="group/btn press-tactile shrink-0 inline-flex items-center gap-2 rounded-full bg-[#efece4] text-[#0a0a0c] hover:bg-white px-5 py-2.5 font-sans-display font-semibold type-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#131318]"
                          >
                            <span>visit</span>
                            <span className="size-4 inline-flex items-center justify-center transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
                              <ArrowUpRightIcon />
                            </span>
                          </a>
                        </div>

                        <ul className="flex flex-col gap-1.5 font-serif-body type-body text-[#efece4]">
                          {item.points.map((pt, ptIdx) => (
                            <li key={ptIdx} className="flex items-baseline gap-2.5">
                              <span
                                className="size-1.5 rounded-full shrink-0 translate-y-[-2px] bg-[#efece4]"
                                aria-hidden="true"
                              />
                              <span>
                                <KineticCopy
                                  text={pt}
                                  numberClassName="font-sans-display font-semibold text-white"
                                />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
