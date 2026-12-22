import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRightIcon } from "@/components/Icons";
import { InteractiveDesk3D } from "@/components/InteractiveDesk3D";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { ARCADE_GAMES, GAMES_PLAYED, PLACES, VISITS } from "@/data/portfolio";
import { Flip, gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";

const SPREAD_TILTS = [-1.4, 1.1, 1.0, -1.2] as const;

function ArcadeCard({ game }: { game: (typeof ARCADE_GAMES)[number] }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const playPreview = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    videoRef.current?.play().catch(() => {});
  };

  const pausePreview = () => {
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
  };

  return (
    <li
      data-arcade-card
      onMouseEnter={playPreview}
      onMouseLeave={pausePreview}
      onFocus={playPreview}
      onBlur={pausePreview}
      className="plane-3d shrink-0 snap-start w-[78vw] sm:w-auto flex"
    >
      <Tilt3DCard className="w-full" options={{ maxTilt: 8, maxShift: 5, hoverScale: 1.025 }}>
        <div className="glass-card-isolate group relative rounded-[22px] overflow-hidden border border-[#0f0f0e]/20 bg-[#0a0a0c] shadow-[0_14px_30px_rgba(15,15,14,0.14)]">
          <div className="relative aspect-[16/10] overflow-hidden bg-[#0a0a0c]">
            <video
              ref={videoRef}
              src={game.video}
              poster={game.poster}
              muted
              loop
              playsInline
              preload="none"
              aria-label={game.alt}
              className="absolute inset-0 size-full object-cover photo-zoom"
            />
          </div>

          <div
            data-theme="dark"
            className="bg-[#0a0a0c] border-t border-white/12 px-3.5 py-2.5 flex items-center justify-between gap-2"
          >
            <a
              href={game.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans-display font-semibold type-sm text-white truncate hover:underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {game.title}
            </a>
            <a
              href={game.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`play ${game.title}`}
              className="group/play press-tactile inline-flex shrink-0 items-center gap-1 rounded-full bg-[#efece4] text-[#0a0a0c] hover:bg-white px-3 py-1 font-sans-display font-semibold type-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c]"
            >
              <span>play</span>
              <span className="size-3.5 inline-flex items-center justify-center transition-transform duration-150 group-hover/play:translate-x-0.5 group-hover/play:-translate-y-0.5">
                <ArrowUpRightIcon />
              </span>
            </a>
          </div>
        </div>
      </Tilt3DCard>
    </li>
  );
}

export function LifeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const placesHostRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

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

  const togglePlaceFocus = useCallback(
    (name: string) => {
      capturePlacesFlip();
      setFocusedPlace((curr) => (curr === name ? null : name));
    },
    [capturePlacesFlip],
  );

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

  useLayoutEffect(() => {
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
  }, [focusedPlace]);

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

          const heading = root.querySelector<HTMLElement>("[data-life-heading]");
          const rule = root.querySelector<HTMLElement>("[data-life-rule]");
          const subHeadings = root.querySelectorAll<HTMLElement>("[data-life-sub]");
          const gameCards = root.querySelectorAll<HTMLElement>("[data-game-card]");
          const arcadeCards = root.querySelectorAll<HTMLElement>("[data-arcade-card]");
          const splits: SplitText[] = [];

          if (heading) {
            const s = SplitText.create(heading, { type: "words", mask: "words" });
            splits.push(s);
            gsap.from(s.words, {
              yPercent: 112,
              rotateX: -65,
              opacity: 0,
              duration: 0.7,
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

          if (gameCards.length) {
            gsap.fromTo(
              gameCards,
              { y: 26, rotateX: desktop ? 14 : 4, scale: 0.96, opacity: 0.25 },
              {
                y: 0,
                rotateX: 0,
                scale: 1,
                opacity: 1,
                duration: 0.68,
                stagger: { amount: 0.22, from: "start" },
                ease: "editorial",
                clearProps: "transform",
                scrollTrigger: { trigger: gameCards[0], start: "top 90%", once: true },
              },
            );
          }

          if (arcadeCards.length) {
            gsap.fromTo(
              arcadeCards,
              { y: 24, rotateX: desktop ? 14 : 4, scale: 0.96, opacity: 0.25 },
              {
                y: 0,
                rotateX: 0,
                scale: 1,
                opacity: 1,
                duration: 0.62,
                stagger: { amount: 0.26, from: "start" },
                ease: "editorial",
                clearProps: "transform",
                scrollTrigger: { trigger: arcadeCards[0], start: "top 90%", once: true },
              },
            );
          }

          return () => {
            splits.forEach((s) => s.revert());
          };
        },
      );
    },
    { scope: sectionRef },
  );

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
      className="relative starlight-chapter py-10 sm:py-20 overflow-x-clip"
    >
      <div className="site-container stage-3d flex flex-col">
        <div className="flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-9">
          <h2 id="life-heading" data-life-heading className="section-heading text-[#0f0f0e]">
            life
          </h2>
          <span data-life-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-9 sm:gap-14">
          {/* Band 1: Places (GSAP Flip 3D Spotlight) & Visits */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 flex flex-col gap-3.5 sm:gap-4">
              <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
                where i&apos;ve lived
              </h3>

              <div ref={placesHostRef} className="flex-1 flex flex-col">
                <ol
                  className={
                    focusedPlace
                      ? "grid grid-cols-3 gap-3 sm:gap-4 flex-1"
                      : "grid grid-cols-2 gap-3 sm:gap-4 flex-1"
                  }
                >
                  {orderedPlaces.map((place) => {
                    const origIdx = PLACES.findIndex((p) => p.name === place.name);
                    const isFocused = focusedPlace === place.name;
                    const tilt = SPREAD_TILTS[origIdx % SPREAD_TILTS.length];

                    const cardLayoutClass = isFocused
                      ? "col-span-3 aspect-[16/8.2] sm:aspect-[16/7.4] rounded-[24px] sm:rounded-[26px] border border-[#0f0f0e] shadow-[0_22px_48px_rgba(15,15,14,0.2)]"
                      : focusedPlace
                        ? "col-span-1 aspect-[4/3.6] sm:aspect-[16/10] rounded-[20px] sm:rounded-[22px] border border-[#0f0f0e]/20 shadow-[0_12px_28px_rgba(15,15,14,0.12)]"
                        : "aspect-[4/3.6] sm:aspect-[16/10] rounded-[22px] sm:rounded-[26px] border border-[#0f0f0e]/20 shadow-[0_12px_28px_rgba(15,15,14,0.12)]";

                    return (
                      <li
                        key={place.name}
                        data-place-card
                        data-flip-id={`place-${place.name}`}
                        style={
                          !focusedPlace
                            ? ({ "--spread-tilt": `${tilt}deg` } as React.CSSProperties)
                            : undefined
                        }
                        className={`glass-card-isolate group relative overflow-hidden bg-[#0a0a0c] ${cardLayoutClass} ${
                          !focusedPlace ? "place-spread-card" : ""
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => togglePlaceFocus(place.name)}
                          aria-expanded={isFocused}
                          aria-label={isFocused ? `collapse ${place.name}` : `expand ${place.name}`}
                          className="block relative size-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] focus-visible:ring-inset"
                        >
                          <img
                            loading="lazy"
                            decoding="async"
                            src={place.image}
                            width={place.width}
                            height={place.height}
                            alt={place.alt}
                            className="absolute inset-0 size-full object-cover photo-zoom"
                          />
                          <div
                            data-theme="dark"
                            className="absolute inset-x-0 bottom-0 bg-[#0a0a0c]/88 border-t border-white/14 px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2"
                          >
                            <span className="font-sans-display font-semibold type-sm text-white truncate">
                              {place.name}
                            </span>
                            <span className="font-serif-body type-sm tabular-nums-strict text-[#b8b4aa] shrink-0">
                              {place.years}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3.5 sm:gap-4">
              <div className="flex items-center justify-between gap-2">
                <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
                  where i go
                </h3>
                <span className="sm:hidden font-sans-display type-sm font-medium text-[#4a4843]">
                  swipe →
                </span>
              </div>
              <ul className="-mx-4 px-4 scroll-px-4 flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-3 no-scrollbar pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-3 lg:grid-cols-1 sm:gap-4 flex-1">
                {VISITS.map((v) => (
                  <li
                    key={v.city}
                    className="snap-start shrink-0 w-[68vw] sm:w-auto flex"
                  >
                    <Tilt3DCard className="w-full flex" options={{ maxTilt: 7, maxShift: 5 }}>
                      <div className="glass-card-isolate group relative w-full rounded-[22px] overflow-hidden aspect-[16/10] sm:aspect-[4/3.6] lg:aspect-auto lg:min-h-[9rem] border border-[#0f0f0e]/20 bg-[#0a0a0c] shadow-[0_12px_26px_rgba(15,15,14,0.12)]">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={v.image}
                          width={v.width}
                          height={v.height}
                          alt={v.alt}
                          className="absolute inset-0 size-full object-cover photo-zoom"
                        />
                        <div
                          data-theme="dark"
                          className="absolute inset-x-0 bottom-0 bg-[#0a0a0c]/88 border-t border-white/14 px-3.5 py-2 sm:px-4 sm:py-2.5 flex items-baseline justify-between gap-2"
                        >
                          <span className="font-sans-display font-semibold type-sm text-white truncate">
                            {v.city}
                          </span>
                          <span className="font-serif-body type-sm text-[#b8b4aa] shrink-0">
                            {v.region}
                          </span>
                        </div>
                      </div>
                    </Tilt3DCard>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Band 2: Interactive 3D Floating Object Desk */}
          <InteractiveDesk3D />

          {/* Band 3: Games I Play — Asymmetric 3D Bento */}
          <div className="flex flex-col gap-3.5 sm:gap-4">
            <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
              games i play
            </h3>
            <ul className="grid grid-cols-12 gap-3.5 sm:gap-4">
              {GAMES_PLAYED.map((g, idx) => {
                const mobileSpan = idx === 0 || idx === 3 ? "col-span-7" : "col-span-5";
                const spanClass =
                  g.layout === "wide"
                    ? `${mobileSpan} md:col-span-8 h-[10.5rem] sm:h-auto md:aspect-[16/6.4]`
                    : g.layout === "tall"
                      ? `${mobileSpan} md:col-span-4 md:row-span-2 h-[10.5rem] sm:h-auto md:aspect-auto md:h-full`
                      : `${mobileSpan} md:col-span-4 h-[10.5rem] sm:h-auto md:aspect-[16/8.2]`;
                return (
                  <li key={g.title} data-game-card className={`plane-3d flex ${spanClass}`}>
                    <Tilt3DCard className="w-full h-full flex" options={{ maxTilt: 6.5, maxShift: 5 }}>
                      <div className="glass-card-isolate group relative size-full rounded-[22px] sm:rounded-[26px] overflow-hidden border border-[#0f0f0e]/20 bg-[#0a0a0c]">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={g.image}
                          width={g.width}
                          height={g.height}
                          alt={g.alt}
                          className="absolute inset-0 size-full object-cover photo-zoom"
                        />
                        <div
                          data-theme="dark"
                          className="absolute inset-x-0 bottom-0 bg-[#0a0a0c]/86 border-t border-white/14 px-3.5 py-2 sm:px-4 sm:py-2.5"
                        >
                          <span className="font-sans-display font-semibold type-sm text-white truncate block">
                            {g.title}
                          </span>
                        </div>
                      </div>
                    </Tilt3DCard>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Band 4: Random Games I Made — Live Hover Video Arcade Stage */}
          <div className="flex flex-col gap-3.5 sm:gap-4">
            <div className="flex items-center justify-between gap-3">
              <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
                random games i made
              </h3>
              <span className="sm:hidden font-sans-display type-sm font-medium text-[#4a4843]">
                swipe →
              </span>
            </div>

            <ul className="-mx-4 px-4 scroll-px-4 flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-3.5 no-scrollbar pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
              {ARCADE_GAMES.map((game) => (
                <ArcadeCard key={game.title} game={game} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
