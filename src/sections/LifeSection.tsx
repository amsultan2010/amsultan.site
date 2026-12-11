import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Glass } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { ARCADE_GAMES, GAMES_PLAYED, PLACES, VISITS } from "@/data/portfolio";
import { Draggable, Flip, gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";

const DESK_REST_POSITIONS = [
  { left: "4%", top: "6%", rot: -5.5 },
  { left: "42%", top: "4%", rot: 3.8 },
  { left: "14%", top: "44%", rot: 4.4 },
  { left: "50%", top: "42%", rot: -4.2 },
] as const;

const SPREAD_TILTS = [-1.1, 0.9, 0.85, -1.0] as const;

export function LifeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const placesHostRef = useRef<HTMLDivElement>(null);
  const arcadeReelRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const deskDraggablesRef = useRef<Draggable[]>([]);

  const [placesMode, setPlacesMode] = useState<"spread" | "desk">("spread");
  const [focusedPlace, setFocusedPlace] = useState<string | null>(null);

  const capturePlacesFlip = useCallback(() => {
    const host = placesHostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = host.querySelectorAll<HTMLElement>("[data-place-card]");
    if (cards.length) {
      flipStateRef.current = Flip.getState(cards, { props: "borderRadius" });
    }
  }, []);

  const switchPlacesMode = useCallback(
    (nextMode: "spread" | "desk") => {
      if (nextMode === placesMode) return;
      // Clear any active desk draggables & inline x/y before capturing Flip state
      deskDraggablesRef.current.forEach((d) => d.kill());
      deskDraggablesRef.current = [];
      capturePlacesFlip();
      if (nextMode === "desk") setFocusedPlace(null);
      setPlacesMode(nextMode);
    },
    [placesMode, capturePlacesFlip],
  );

  const togglePlaceFocus = useCallback(
    (name: string) => {
      if (placesMode !== "spread") return;
      capturePlacesFlip();
      setFocusedPlace((curr) => (curr === name ? null : name));
    },
    [placesMode, capturePlacesFlip],
  );

  const tidyDesk = useCallback(() => {
    const host = placesHostRef.current;
    if (!host) return;
    const cards = host.querySelectorAll<HTMLElement>("[data-place-card]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cards.forEach((card, idx) => {
      const rest = DESK_REST_POSITIONS[idx % DESK_REST_POSITIONS.length];
      gsap.to(card, {
        x: 0,
        y: 0,
        rotation: rest.rot,
        zIndex: idx + 1,
        duration: reduced ? 0 : 0.56,
        ease: "editorial",
        overwrite: "auto",
      });
    });
  }, []);

  // Close Flip spotlight on Escape
  useEffect(() => {
    if (!focusedPlace) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        capturePlacesFlip();
        setFocusedPlace(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusedPlace, capturePlacesFlip]);

  // Execute GSAP Flip right after React commits mode/spotlight changes
  useLayoutEffect(() => {
    const host = placesHostRef.current;
    if (!host) return;
    const cards = [...host.querySelectorAll<HTMLElement>("[data-place-card]")];

    if (placesMode === "spread") {
      // Clear any desk inline drag transforms cleanly before Flip animates
      cards.forEach((card) => {
        gsap.set(card, { clearProps: "transform,zIndex" });
      });
    } else {
      cards.forEach((card, idx) => {
        const rest = DESK_REST_POSITIONS[idx % DESK_REST_POSITIONS.length];
        gsap.set(card, { x: 0, y: 0, rotation: rest.rot, zIndex: idx + 1 });
      });
    }

    const prevState = flipStateRef.current;
    if (prevState) {
      flipStateRef.current = null;
      Flip.from(prevState, {
        duration: 0.58,
        ease: "editorial",
        absolute: true,
        nested: true,
        prune: true,
        onComplete: () => {
          ScrollTrigger.refresh();
        },
      });
    }

    // Attach GSAP Draggable + Inertia physics in "desk" mode
    deskDraggablesRef.current.forEach((d) => d.kill());
    deskDraggablesRef.current = [];

    if (placesMode === "desk" && cards.length) {
      const clampTilt = gsap.utils.clamp(-14, 14);
      const created = Draggable.create(cards, {
        type: "x,y",
        bounds: host,
        inertia: true,
        edgeResistance: 0.72,
        zIndexBoost: true,
        cursor: "grab",
        activeCursor: "grabbing",
        onDrag: function () {
          const rot = clampTilt(this.deltaX * 0.45);
          gsap.to(this.target, { rotation: `+=${rot * 0.15}`, duration: 0.18, overwrite: "auto" });
        },
      });
      deskDraggablesRef.current = created;
    }

    return () => {
      deskDraggablesRef.current.forEach((d) => d.kill());
      deskDraggablesRef.current = [];
    };
  }, [placesMode, focusedPlace]);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          ok: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
          fine: "(hover: hover) and (pointer: fine)",
        },
        (context) => {
          const { ok, desktop, fine } = context.conditions ?? {};
          if (!ok) return;

          const heading = root.querySelector<HTMLElement>("[data-life-heading]");
          const rule = root.querySelector<HTMLElement>("[data-life-rule]");
          const subHeadings = root.querySelectorAll<HTMLElement>("[data-life-sub]");
          const placeYears = root.querySelectorAll<HTMLElement>("[data-place-years]");
          const parallaxFrames = root.querySelectorAll<HTMLElement>("[data-life-parallax]");
          const placesCol = root.querySelector<HTMLElement>("[data-life-places-col]");
          const visitsCol = root.querySelector<HTMLElement>("[data-life-visits-col]");
          const band1 = root.querySelector<HTMLElement>("[data-life-band1]");
          const gameCards = root.querySelectorAll<HTMLElement>("[data-game-card]");
          const splits: SplitText[] = [];
          const draggables: Draggable[] = [];

          if (heading) {
            const s = SplitText.create(heading, { type: "words", mask: "words" });
            splits.push(s);
            gsap.from(s.words, {
              yPercent: 108,
              opacity: 0,
              duration: 0.66,
              stagger: 0.05,
              ease: "editorial",
              scrollTrigger: { trigger: heading, start: "top 90%", once: true },
            });
          }

          if (rule) {
            gsap.fromTo(
              rule,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: rule,
                  start: "top 92%",
                  end: "top 58%",
                  scrub: true,
                },
              },
            );
          }

          subHeadings.forEach((el) => {
            const s = SplitText.create(el, { type: "words", mask: "words" });
            splits.push(s);
            gsap.from(s.words, {
              yPercent: 105,
              opacity: 0,
              duration: 0.56,
              stagger: 0.04,
              ease: "editorial",
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            });
          });

          // Scrubbed window parallax inside every city & game photo frame
          parallaxFrames.forEach((frame) => {
            const card = frame.closest("li") ?? frame;
            gsap.fromTo(
              frame,
              { yPercent: -7.5, scale: 1.18 },
              {
                yPercent: 7.5,
                scale: 1.18,
                ease: "none",
                force3D: true,
                scrollTrigger: {
                  trigger: card,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });

          // Opposing desktop depth planes between Places (8-col) and Visits (4-col)
          if (desktop && band1 && placesCol && visitsCol) {
            gsap.fromTo(
              placesCol,
              { y: 12 },
              {
                y: -12,
                ease: "none",
                force3D: true,
                scrollTrigger: {
                  trigger: band1,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
            gsap.fromTo(
              visitsCol,
              { y: 36 },
              {
                y: -22,
                ease: "none",
                force3D: true,
                scrollTrigger: {
                  trigger: band1,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }

          // Pure-GPU entrance on Games I Play bento (zero clip-path mask re-rasterization over Glass)
          if (gameCards.length) {
            gsap.fromTo(
              gameCards,
              { y: 18, scale: 0.975, opacity: 0.25 },
              {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.64,
                stagger: { amount: 0.2, from: "start" },
                ease: "editorial",
                clearProps: "transform",
                scrollTrigger: { trigger: gameCards[0], start: "top 90%", once: true },
              },
            );
          }

          placeYears.forEach((el, idx) => {
            const finalText = el.dataset.placeYears || el.textContent || "";
            gsap.to(el, {
              duration: 0.55,
              delay: idx * 0.06,
              scrambleText: {
                text: finalText,
                chars: "0123456789",
                speed: 0.65,
                revealDelay: 0.04,
              },
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            });
          });

          // Physics-backed GSAP Draggable + Inertia throw on the Arcade Reel (desktop pointer)
          const reel = arcadeReelRef.current;
          let onReelScroll: (() => void) | null = null;
          let skewSettleTimer = 0;

          if (reel && fine) {
            const arcadeCards = [...reel.querySelectorAll<HTMLElement>("[data-arcade-card]")];
            const skewTo = gsap.quickTo(arcadeCards, "skewX", { duration: 0.34, ease: "power3.out" });
            const clampSkew = gsap.utils.clamp(-2.8, 2.8);
            let lastLeft = reel.scrollLeft;

            onReelScroll = () => {
              const dx = reel.scrollLeft - lastLeft;
              lastLeft = reel.scrollLeft;
              skewTo(clampSkew(dx * -0.09));
              window.clearTimeout(skewSettleTimer);
              skewSettleTimer = window.setTimeout(() => skewTo(0), 90);
            };
            reel.addEventListener("scroll", onReelScroll, { passive: true });

            const created = Draggable.create(reel, {
              type: "scrollLeft",
              inertia: true,
              edgeResistance: 0.74,
              dragClickables: false,
              allowNativeTouchScrolling: true,
              cursor: "grab",
              activeCursor: "grabbing",
              onDragStart: () => {
                reel.style.scrollSnapType = "none";
              },
              onThrowComplete: () => {
                skewTo(0);
              },
              onDragEnd: function () {
                if (!this.tween) skewTo(0);
              },
            });
            draggables.push(...created);
          }

          return () => {
            splits.forEach((s) => s.revert());
            draggables.forEach((d) => d.kill());
            if (reel && onReelScroll) {
              reel.removeEventListener("scroll", onReelScroll);
              reel.style.scrollSnapType = "";
            }
            window.clearTimeout(skewSettleTimer);
          };
        },
      );
    },
    { scope: sectionRef },
  );

  useEffect(() => {
    const root = sectionRef.current;
    const reel = arcadeReelRef.current;
    if (!root || !reel) return;
    const videos = [...root.querySelectorAll<HTMLVideoElement>("[data-arcade-loop]")];
    if (!videos.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videos.forEach((v) => v.pause());
      return;
    }

    let reelInViewport = false;
    let isScrollingFast = false;
    let scrollSettleTimer = 0;
    const playTimers: number[] = [];
    const visibleInReel = new Set<HTMLVideoElement>();

    const clearPlayTimers = () => {
      while (playTimers.length) window.clearTimeout(playTimers.pop());
    };

    const syncVideos = () => {
      clearPlayTimers();
      let playing = 0;
      for (const video of videos) {
        const shouldPlay = reelInViewport && !isScrollingFast && visibleInReel.has(video) && playing < 2;
        if (shouldPlay) {
          const delay = playing * 140;
          playing++;
          if (video.paused) {
            const id = window.setTimeout(() => {
              if (!reelInViewport || isScrollingFast || !visibleInReel.has(video)) return;
              const p = video.play();
              if (p && typeof p.catch === "function") p.catch(() => {});
            }, delay);
            playTimers.push(id);
          }
        } else if (!video.paused) {
          video.pause();
        }
      }
    };

    const viewportObs = new IntersectionObserver(
      (entries) => {
        reelInViewport = entries[0]?.isIntersecting ?? false;
        syncVideos();
      },
      { rootMargin: "40px 0px", threshold: 0.05 },
    );
    viewportObs.observe(reel);

    const horizontalObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) visibleInReel.add(video);
          else visibleInReel.delete(video);
        });
        syncVideos();
      },
      { root: reel, rootMargin: "0px 40px", threshold: 0.35 },
    );
    videos.forEach((v) => horizontalObs.observe(v));

    const onScroll = () => {
      if (!reelInViewport) return;
      if (!isScrollingFast) {
        isScrollingFast = true;
        clearPlayTimers();
        videos.forEach((v) => {
          if (!v.paused) v.pause();
        });
      }
      window.clearTimeout(scrollSettleTimer);
      scrollSettleTimer = window.setTimeout(() => {
        isScrollingFast = false;
        syncVideos();
      }, 280);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      clearPlayTimers();
      viewportObs.disconnect();
      horizontalObs.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(scrollSettleTimer);
      videos.forEach((v) => v.pause());
    };
  }, []);

  const scrollArcade = (dir: -1 | 1) => {
    const reel = arcadeReelRef.current;
    if (!reel) return;
    const step = Math.max(320, Math.round(reel.clientWidth * 0.72));
    const maxScroll = Math.max(0, reel.scrollWidth - reel.clientWidth);
    const target = gsap.utils.clamp(0, maxScroll, reel.scrollLeft + dir * step);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      reel.scrollLeft = target;
      return;
    }

    reel.style.scrollSnapType = "none";
    gsap.to(reel, {
      scrollTo: { x: target },
      duration: 0.65,
      ease: "editorial",
      overwrite: "auto",
    });
  };

  // When a place is spotlight-focused, place it first so Flip glides it into the panoramic hero slot
  const orderedPlaces = focusedPlace
    ? [
        ...PLACES.filter((p) => p.name === focusedPlace),
        ...PLACES.filter((p) => p.name !== focusedPlace),
      ]
    : PLACES;

  return (
    <section
      ref={sectionRef}
      id="life"
      data-chapter="life"
      data-theme="light"
      data-glisse-refraction="off"
      aria-labelledby="life-heading"
      className="relative starlight-chapter py-9 sm:py-18 overflow-x-clip"
    >
      <div className="site-container flex flex-col">
        <div className="flex flex-col gap-2.5 sm:gap-4 mb-5 sm:mb-8">
          <h2 id="life-heading" data-life-heading className="section-heading text-[#0f0f0e]">
            life
          </h2>
          <span data-life-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-7 sm:gap-11">
          {/* Band 1: Unified Places (Flip spotlight + Draggable desk) & Visits Spread */}
          <div data-life-band1 className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-stretch">
            {/* Left 8 cols: Where I've Lived — interactive Flip spread & Draggable photo desk */}
            <div data-life-places-col className="lg:col-span-8 flex flex-col gap-3.5 sm:gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <h3 data-life-sub className="font-sans-display font-semibold text-[1.24rem] sm:text-[1.55rem] tracking-[-0.025em] text-[#0f0f0e]">
                  where i&apos;ve lived
                </h3>

                <div className="flex items-center gap-2">
                  {placesMode === "desk" && (
                    <button
                      type="button"
                      onClick={tidyDesk}
                      className="rounded-full border border-[#0f0f0e]/20 bg-white/60 px-3 py-1 font-sans-display text-[0.84rem] font-medium text-[#0f0f0e] hover:bg-white active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e]"
                    >
                      tidy
                    </button>
                  )}

                  {/* Connected segmented toggle: spread (click to Flip expand) vs desk (grab & fling) */}
                  <div
                    role="group"
                    aria-label="places layout mode"
                    className="hidden sm:inline-flex items-center rounded-full border border-[#0f0f0e]/18 bg-[#e4dfd3]/75 p-0.5"
                  >
                    <button
                      type="button"
                      aria-pressed={placesMode === "spread"}
                      onClick={() => switchPlacesMode("spread")}
                      className={`rounded-full px-3 py-1 font-sans-display text-[0.84rem] font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                        placesMode === "spread"
                          ? "bg-[#0f0f0e] text-[#efece4]"
                          : "text-[#0f0f0e]/70 hover:text-[#0f0f0e]"
                      }`}
                    >
                      spread
                    </button>
                    <button
                      type="button"
                      aria-pressed={placesMode === "desk"}
                      onClick={() => switchPlacesMode("desk")}
                      className={`rounded-full px-3 py-1 font-sans-display text-[0.84rem] font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                        placesMode === "desk"
                          ? "bg-[#0f0f0e] text-[#efece4]"
                          : "text-[#0f0f0e]/70 hover:text-[#0f0f0e]"
                      }`}
                    >
                      desk
                    </button>
                  </div>
                </div>
              </div>

              <div
                ref={placesHostRef}
                className={
                  placesMode === "desk"
                    ? "relative flex-1 min-h-[25rem] sm:min-h-[30rem] rounded-[26px] border border-dashed border-[#0f0f0e]/24 bg-[#e4dfd3]/45 overflow-hidden select-none"
                    : "flex-1 flex flex-col"
                }
              >
                <ol
                  className={
                    placesMode === "desk"
                      ? "relative size-full min-h-[25rem] sm:min-h-[30rem]"
                      : focusedPlace
                        ? "grid grid-cols-3 gap-3 sm:gap-4 flex-1"
                        : "grid grid-cols-2 gap-3 sm:gap-4 flex-1"
                  }
                >
                  {orderedPlaces.map((place) => {
                    const origIdx = PLACES.findIndex((p) => p.name === place.name);
                    const isFocused = placesMode === "spread" && focusedPlace === place.name;
                    const rest = DESK_REST_POSITIONS[origIdx % DESK_REST_POSITIONS.length];
                    const tilt = SPREAD_TILTS[origIdx % SPREAD_TILTS.length];

                    const cardLayoutClass =
                      placesMode === "desk"
                        ? "absolute w-[44%] sm:w-[44%] aspect-[16/10] rounded-[22px] border-2 border-[#0f0f0e] shadow-[0.35rem_0.35rem_0_#0f0f0e]"
                        : isFocused
                          ? "col-span-3 aspect-[16/8.2] sm:aspect-[16/7.4] rounded-[24px] sm:rounded-[26px] border-2 border-[#0f0f0e] shadow-[0_18px_40px_rgba(15,15,14,0.18)]"
                          : focusedPlace
                            ? "col-span-1 aspect-[4/3.6] sm:aspect-[16/10] rounded-[20px] sm:rounded-[22px] border border-[#0f0f0e]/18 shadow-[0_10px_24px_rgba(15,15,14,0.1)]"
                            : "aspect-[4/3.6] sm:aspect-[16/10] rounded-[22px] sm:rounded-[26px] border border-[#0f0f0e]/18 shadow-[0_10px_24px_rgba(15,15,14,0.1)]";

                    return (
                      <li
                        key={place.name}
                        data-place-card
                        data-flip-id={`place-${place.name}`}
                        style={
                          placesMode === "desk"
                            ? { left: rest.left, top: rest.top }
                            : !focusedPlace
                              ? ({ "--spread-tilt": `${tilt}deg` } as React.CSSProperties)
                              : undefined
                        }
                        className={`glass-card-isolate group relative overflow-hidden bg-[#121215] ${cardLayoutClass} ${
                          placesMode === "spread" && !focusedPlace ? "place-spread-card" : ""
                        }`}
                      >
                        {placesMode === "spread" ? (
                          <button
                            type="button"
                            onClick={() => togglePlaceFocus(place.name)}
                            aria-expanded={isFocused}
                            aria-label={isFocused ? `collapse ${place.name}` : `expand ${place.name}`}
                            className="block relative size-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] focus-visible:ring-inset"
                          >
                            <div data-life-parallax className="absolute inset-0">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={place.image}
                                width={place.width}
                                height={place.height}
                                alt={place.alt}
                                className="size-full object-cover"
                              />
                            </div>
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/44 via-black/14 to-transparent"
                            />
                            <div data-theme="dark" className="absolute inset-x-2.5 bottom-2.5 sm:inset-x-3 sm:bottom-3">
                              <Glass
                                variant="clear"
                                style={
                                  {
                                    borderRadius: 16,
                                    "--lg-glass-clear": "rgb(14 14 18 / 0.18)",
                                    "--lg-blur": "1.25px",
                                    "--lg-saturate": 1.9,
                                    "--lg-rim-shine": 1,
                                  } as React.CSSProperties
                                }
                                className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5"
                              >
                                <span className="font-sans-display font-semibold text-[0.94rem] sm:text-[1.12rem] leading-tight text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.65)] truncate">
                                  {place.name}
                                </span>
                                <span
                                  data-place-years={place.years}
                                  className="font-serif-body text-[0.82rem] sm:text-[0.98rem] tabular-nums-strict text-white/92 [text-shadow:0_1px_6px_rgba(0,0,0,0.65)] shrink-0"
                                >
                                  {place.years}
                                </span>
                              </Glass>
                            </div>
                          </button>
                        ) : (
                          <div className="relative size-full">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={place.image}
                              width={place.width}
                              height={place.height}
                              alt={place.alt}
                              draggable={false}
                              className="absolute inset-0 size-full object-cover pointer-events-none"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/44 via-black/14 to-transparent"
                            />
                            <div data-theme="dark" className="pointer-events-none absolute inset-x-2.5 bottom-2.5 sm:inset-x-3 sm:bottom-3">
                              <Glass
                                variant="clear"
                                style={
                                  {
                                    borderRadius: 14,
                                    "--lg-glass-clear": "rgb(14 14 18 / 0.22)",
                                    "--lg-blur": "1.25px",
                                    "--lg-saturate": 1.9,
                                    "--lg-rim-shine": 1,
                                  } as React.CSSProperties
                                }
                                className="flex items-baseline justify-between gap-2 px-3 py-2"
                              >
                                <span className="font-sans-display font-semibold text-[0.92rem] sm:text-[1.04rem] leading-tight text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.65)] truncate">
                                  {place.name}
                                </span>
                                <span className="font-serif-body text-[0.8rem] sm:text-[0.9rem] tabular-nums-strict text-white/92 shrink-0">
                                  {place.years}
                                </span>
                              </Glass>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* Right 4 cols: Where I Go — horizontal snap shelf on mobile (zero vertical card stack), 3-row stack on desktop */}
            <div data-life-visits-col className="lg:col-span-4 flex flex-col gap-3 sm:gap-4">
              <div className="flex items-center justify-between gap-2">
                <h3 data-life-sub className="font-sans-display font-semibold text-[1.24rem] sm:text-[1.55rem] tracking-[-0.025em] text-[#0f0f0e]">
                  where i go
                </h3>
                <span className="sm:hidden font-sans-display text-[0.88rem] font-medium text-[#0f0f0e]/58">
                  swipe →
                </span>
              </div>
              <ul className="-mx-4 px-4 scroll-px-4 flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-3 no-scrollbar pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-3 lg:grid-cols-1 sm:gap-4 flex-1">
                {VISITS.map((v) => (
                  <li
                    key={v.city}
                    className="glass-card-isolate group relative snap-start shrink-0 w-[68vw] sm:w-auto rounded-[20px] sm:rounded-[24px] overflow-hidden aspect-[16/10] sm:aspect-[4/3.6] lg:aspect-auto lg:min-h-[8.8rem] border border-[#0f0f0e]/18 bg-[#121215] shadow-[0_10px_22px_rgba(15,15,14,0.09)]"
                  >
                    <div data-life-parallax className="absolute inset-0">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={v.image}
                        width={v.width}
                        height={v.height}
                        alt={v.alt}
                        className="size-full object-cover"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 via-black/12 to-transparent"
                    />
                    <div data-theme="dark" className="absolute inset-x-2.5 bottom-2.5 sm:inset-x-3 sm:bottom-3">
                      <Glass
                        variant="clear"
                        style={
                          {
                            borderRadius: 15,
                            "--lg-glass-clear": "rgb(14 14 18 / 0.18)",
                            "--lg-blur": "1.25px",
                            "--lg-saturate": 1.9,
                            "--lg-rim-shine": 1,
                          } as React.CSSProperties
                        }
                        className="flex items-baseline justify-between gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5"
                      >
                        <span className="font-sans-display font-semibold text-[0.98rem] sm:text-[1.12rem] leading-tight text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.65)] truncate">
                          {v.city}
                        </span>
                        <span className="font-serif-body text-[0.86rem] sm:text-[0.98rem] leading-tight text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.65)] shrink-0">
                          {v.region}
                        </span>
                      </Glass>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Band 2: Games I Play — Tighter asymmetric 12-col editorial bento with curtain reveals */}
          <div className="flex flex-col gap-3.5 sm:gap-4">
            <h3 data-life-sub className="font-sans-display font-semibold text-[1.24rem] sm:text-[1.55rem] tracking-[-0.025em] text-[#0f0f0e]">
              games i play
            </h3>
            <ul className="grid grid-cols-12 gap-3 sm:gap-4">
              {GAMES_PLAYED.map((g, idx) => {
                const mobileSpan = idx === 0 || idx === 3 ? "col-span-7" : "col-span-5";
                const spanClass =
                  g.layout === "wide"
                    ? `${mobileSpan} md:col-span-8 h-[9.5rem] sm:h-auto md:aspect-[16/6.4]`
                    : g.layout === "tall"
                      ? `${mobileSpan} md:col-span-4 md:row-span-2 h-[9.5rem] sm:h-auto md:aspect-auto md:h-full`
                      : `${mobileSpan} md:col-span-4 h-[9.5rem] sm:h-auto md:aspect-[16/8.2]`;
                return (
                  <li
                    key={g.title}
                    data-game-card
                    className={`glass-card-isolate group relative rounded-[22px] sm:rounded-[26px] overflow-hidden border border-[#0f0f0e]/18 bg-[#121215] ${spanClass}`}
                  >
                    <div data-life-parallax className="absolute inset-0">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={g.image}
                        width={g.width}
                        height={g.height}
                        alt={g.alt}
                        className="size-full object-cover"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-20 bg-gradient-to-t from-black/36 via-black/10 to-transparent"
                    />
                    <div data-theme="dark" className="absolute left-2.5 bottom-2.5 sm:left-3.5 sm:bottom-3.5 max-w-[calc(100%-1.25rem)]">
                      <Glass
                        variant="clear"
                        style={
                          {
                            borderRadius: 999,
                            "--lg-glass-clear": "rgb(14 14 18 / 0.20)",
                            "--lg-blur": "1.25px",
                            "--lg-saturate": 1.9,
                            "--lg-rim-shine": 1,
                          } as React.CSSProperties
                        }
                        className="font-sans-display font-semibold text-[0.9rem] sm:text-[1.08rem] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.65)] truncate px-3.5 py-1.5 sm:px-4 sm:py-1.5"
                      >
                        {g.title}
                      </Glass>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Band 3: Random Games I Made — Draggable + Inertia horizontal arcade reel */}
          <div className="flex flex-col gap-3.5 sm:gap-4">
            <div className="flex items-center justify-between gap-3">
              <h3 data-life-sub className="font-sans-display font-semibold text-[1.24rem] sm:text-[1.55rem] tracking-[-0.025em] text-[#0f0f0e]">
                random games i made
              </h3>

              <div className="flex items-center gap-2">
                <span className="lg:hidden font-sans-display text-[0.9rem] font-medium text-[#0f0f0e]/58">
                  swipe →
                </span>
                <div className="hidden lg:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollArcade(-1)}
                    aria-label="scroll arcade games left"
                    className="size-10 inline-flex items-center justify-center rounded-full border border-[#0f0f0e]/20 bg-white/55 text-[#0f0f0e] hover:bg-white transition-[background-color,transform] duration-150 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e]"
                  >
                    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollArcade(1)}
                    aria-label="scroll arcade games right"
                    className="size-10 inline-flex items-center justify-center rounded-full border border-[#0f0f0e]/20 bg-white/55 text-[#0f0f0e] hover:bg-white transition-[background-color,transform] duration-150 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e]"
                  >
                    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div
              ref={arcadeReelRef}
              className="-mx-4 px-4 scroll-px-4 sm:-mx-[2.5vw] sm:px-[2.5vw] sm:scroll-px-[2.5vw] lg:mx-0 lg:px-0 lg:scroll-px-0 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1 select-none"
            >
              <ul className="flex flex-nowrap gap-3.5 sm:gap-5 w-max">
                {ARCADE_GAMES.map((game) => (
                  <li
                    key={game.title}
                    data-arcade-card
                    className="glass-card-isolate group relative snap-start shrink-0 w-[78vw] sm:w-[22rem] lg:w-[24.5rem] rounded-[22px] sm:rounded-[26px] overflow-hidden border border-[#0f0f0e]/18 bg-[#121215] shadow-[0_10px_24px_rgba(15,15,14,0.1)]"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0a0a0c]">
                      <video
                        muted
                        loop
                        playsInline
                        preload="none"
                        poster={game.poster}
                        aria-hidden="true"
                        data-arcade-loop
                        className="absolute inset-0 size-full object-cover photo-zoom"
                      >
                        <source src={game.video} type="video/mp4" />
                      </video>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/52 via-black/18 to-transparent"
                      />
                      <div
                        data-theme="dark"
                        className="absolute inset-x-3 bottom-3 sm:inset-x-3.5 sm:bottom-3.5 flex items-center justify-between gap-2.5"
                      >
                        <a
                          href={game.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-sans-display font-semibold text-[1.02rem] sm:text-[1.12rem] leading-tight text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] truncate hover:underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          {game.title}
                        </a>
                        <a
                          href={game.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`play ${game.title}`}
                          className="group/play inline-flex shrink-0 rounded-full outline-none transition-transform duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c]"
                        >
                          <Glass
                            variant="clear"
                            interactive
                            style={
                              {
                                borderRadius: 999,
                                padding: "7px 14px",
                                "--lg-glass-clear": "rgb(12 12 16 / 0.28)",
                                "--lg-glass-clear-active": "rgb(12 12 16 / 0.42)",
                                "--lg-blur": "1.5px",
                                "--lg-rim-shine": 1,
                              } as React.CSSProperties
                            }
                            className="inline-flex items-center gap-1.5 font-sans-display font-semibold text-[0.9rem] text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]"
                          >
                            <span>play</span>
                            <span className="size-3.5 inline-flex items-center justify-center transition-transform duration-150 group-hover/play:translate-x-0.5 group-hover/play:-translate-y-0.5">
                              <ArrowUpRightIcon />
                            </span>
                          </Glass>
                        </a>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
