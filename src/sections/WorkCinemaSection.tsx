import { useCallback, useEffect, useRef } from "react";
import { BgField } from "@/components/BgField";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticCopy } from "@/components/KineticNumber";
import { WORK_ITEMS } from "@/data/portfolio";
import { gsap, observeInView, onEnterOnce, scrollState, SplitText, subscribeScroll, useGSAP } from "@/lib/motion";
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
  const settleTimerRef = useRef(0);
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
    const hidden = typeof document !== "undefined" && document.hidden;

    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      const item = WORK_ITEMS[idx];
      // Keep AT MOST 1 active hardware video decoder (0 when offscreen, hidden, or inactive card!)
      const isTargetCard = !isDesktop ? idx === 0 : idx === activeIndexRef.current;

      if (!inViewRef.current || hidden || !isTargetCard) {
        if (!vid.paused) vid.pause();
        if (vid.getAttribute("src")) {
          vid.removeAttribute("src");
          vid.load();
        }
        return;
      }

      if (!reduced && !scrollingRef.current && !scrollState.isScrolling) {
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
    document.addEventListener("visibilitychange", syncVideos);

    let decodedPosters = false;
    const stopApproach = observeInView(
      sectionRef.current,
      (near) => {
        // Pre-promote & pre-decode 400px BEFORE reaching #work so zero mid-scroll layer promotion
        // or JPEG decode hitches happen when card 2 & 3 enter; release immediately when offscreen!
        const wc = near ? "transform" : "auto";
        if (trackRef.current) trackRef.current.style.willChange = wc;
        cardRefs.current.forEach((c) => {
          if (c) c.style.willChange = wc;
        });
        if (near && !decodedPosters) {
          decodedPosters = true;
          WORK_ITEMS.forEach((item) => {
            const img = new Image();
            img.src = item.image;
            if (typeof img.decode === "function") img.decode().catch(() => {});
          });
        }
      },
      "400px 0px",
    );

    const stopVis = observeInView(
      sectionRef.current,
      (visible) => {
        inViewRef.current = visible;
        if (visible && scrollState.isScrolling) {
          scrollingRef.current = true;
          window.clearTimeout(settleTimerRef.current);
          settleTimerRef.current = window.setTimeout(() => {
            scrollingRef.current = false;
            syncVideos();
          }, 180);
          return;
        }
        syncVideos();
      },
      "120px 0px",
    );

    return () => {
      window.clearTimeout(settleTimerRef.current);
      mqDesktop.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", syncVideos);
      stopApproach();
      stopVis();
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
        const cleanups: (() => void)[] = [];
        const heading = root.querySelector<HTMLElement>("[data-work-heading]");
        const rule = root.querySelector<HTMLElement>("[data-work-rule]");
        let split: SplitText | null = null;
        if (heading) {
          split = SplitText.create(heading, { type: "words", mask: "words" });
          gsap.set(split.words, { yPercent: 112, rotateX: -65, opacity: 0 });
          cleanups.push(
            onEnterOnce(heading, () => {
              if (!split) return;
              gsap.to(split.words, {
                yPercent: 0,
                rotateX: 0,
                opacity: 1,
                duration: 0.72,
                stagger: 0.055,
                ease: "editorial",
                onComplete: () => {
                  split?.revert();
                  split = null;
                },
              });
            }),
          );
        }
        if (rule) {
          gsap.set(rule, { scaleX: 0 });
          cleanups.push(
            onEnterOnce(rule, () => {
              gsap.to(rule, { scaleX: 1, duration: 0.78, ease: "editorial", clearProps: "transform" });
            }),
          );
        }
        return () => {
          cleanups.forEach((fn) => fn());
          split?.revert();
        };
      });

      mm.add("(min-width: 961px) and (prefers-reduced-motion: no-preference)", () => {
        const stageWrap = stageWrapRef.current;
        const track = trackRef.current;
        if (!stageWrap || !track) return;

        let totalDist = 0;
        let stageTop = 0;
        let scrollSpan = 1;
        let vw = window.innerWidth;
        let cardCenters: number[] = [];
        let lastProgress = -1;
        let lastIdx = 0;

        const measure = () => {
          vw = window.innerWidth;
          totalDist = Math.max(0, track.scrollWidth - vw);
          const wrapH = window.innerHeight + Math.max(1500, Math.round(totalDist * 1.42));
          stageWrap.style.height = `${wrapH}px`;
          stageTop = stageWrap.getBoundingClientRect().top + window.scrollY;
          scrollSpan = Math.max(1, wrapH - window.innerHeight);
          cardCenters = cardRefs.current.map((card) => {
            if (!card) return 0;
            return card.offsetLeft + card.offsetWidth * 0.5;
          });
        };

        const applyFrame = (progress: number, forceAll = false) => {
          const translateX = -progress * totalDist;
          track.style.transform = `translate3d(${translateX.toFixed(1)}px, 0, 0)`;

          const viewCenter = vw * 0.5;
          for (let i = 0; i < cardRefs.current.length; i++) {
            const card = cardRefs.current[i];
            if (!card) continue;
            const screenCenter = cardCenters[i] + translateX;
            const norm = (screenCenter - viewCenter) / Math.max(1, vw * 0.62);
            if (!forceAll && Math.abs(norm) > 1.65) continue;
            const clamped = Math.max(-1.4, Math.min(1.4, norm));
            const rotY = -clamped * 14;
            const scale = 1 - Math.abs(clamped) * 0.065;
            card.style.transform = `perspective(1400px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          }

          if (watermarkRef.current) {
            watermarkRef.current.style.transform = `translate3d(${(-progress * 180).toFixed(1)}px, 0, 0)`;
          }
          if (fillRef.current) {
            fillRef.current.style.transform = `scaleX(${Math.max(0.06, progress).toFixed(4)})`;
          }

          const idx = Math.min(
            WORK_ITEMS.length - 1,
            Math.round(progress * (WORK_ITEMS.length - 1)),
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
        };

        const onScroll = (y: number) => {
          if (!inViewRef.current) return;
          const progress = Math.max(0, Math.min(1, (y - stageTop) / scrollSpan));
          if (Math.abs(progress - lastProgress) < 0.0003) return;
          lastProgress = progress;

          if (!scrollingRef.current) {
            scrollingRef.current = true;
            syncVideos();
          }
          window.clearTimeout(settleTimerRef.current);
          settleTimerRef.current = window.setTimeout(() => {
            scrollingRef.current = false;
            syncVideos();
          }, 180);

          applyFrame(progress);
        };

        measure();
        applyFrame(Math.max(0, Math.min(1, ((window.scrollY || 0) - stageTop) / scrollSpan)), true);

        const onResize = () => {
          measure();
          lastProgress = -1;
          onScroll(window.scrollY || 0);
        };

        window.addEventListener("resize", onResize, { passive: true });
        const stopScroll = subscribeScroll(onScroll);

        // Re-measure once fonts finish settling in case above-fold height shifted slightly
        let fontsAlive = true;
        document.fonts?.ready?.then(() => {
          if (!fontsAlive) return;
          stageTop = stageWrap.getBoundingClientRect().top + window.scrollY;
        });

        return () => {
          fontsAlive = false;
          window.clearTimeout(settleTimerRef.current);
          window.removeEventListener("resize", onResize);
          stopScroll();
          stageWrap.style.height = "";
          track.style.transform = "";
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

                    <div className="relative z-10 bg-[#131318] border-t border-white/14 px-5 py-4 sm:px-7 sm:py-5 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            loading="lazy"
                            decoding="async"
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
