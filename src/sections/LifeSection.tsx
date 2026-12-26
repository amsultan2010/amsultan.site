import { memo, useEffect, useRef, useState } from "react";
import { Glass } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { InteractiveDesk3D } from "@/components/InteractiveDesk3D";
import { ARCADE_GAMES, GAMES_PLAYED, PLACES, VISITS } from "@/data/portfolio";
import { gsap, observeInView, onEnterOnce, SplitText, subscribeScroll, useGSAP } from "@/lib/motion";

const PlacesCoverFlow = memo(function PlacesCoverFlow() {
  const bandRef = useRef<HTMLDivElement>(null);
  const [activePlace, setActivePlace] = useState(0);

  useGSAP(
    () => {
      const el = bandRef.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        let inView = false;
        let lastPlace = 0;
        let elTop = 0;
        let elH = 420;
        let vh = window.innerHeight || 900;

        const measure = () => {
          vh = window.innerHeight || 900;
          const r = el.getBoundingClientRect();
          elTop = r.top + window.scrollY;
          elH = Math.max(1, r.height);
        };
        measure();

        const stopVis = observeInView(
          el,
          (vis) => {
            inView = vis;
            if (vis) measure();
          },
          "40px 0px",
        );

        const stopScroll = subscribeScroll((y) => {
          if (!inView) return;
          const start = elTop - vh * 0.78;
          const end = elTop + elH - vh * 0.22;
          const p = Math.max(0, Math.min(1, (y - start) / Math.max(1, end - start)));
          const count = PLACES.length;
          const next = Math.min(count - 1, Math.floor(p * count));
          if (next !== lastPlace) {
            lastPlace = next;
            setActivePlace(next);
          }
        });

        window.addEventListener("resize", measure, { passive: true });
        return () => {
          stopVis();
          stopScroll();
          window.removeEventListener("resize", measure);
        };
      });
    },
    { scope: bandRef },
  );

  return (
    <div ref={bandRef} style={{ contain: "layout style" }} className="flex flex-col gap-4 sm:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
          where i&apos;ve lived
        </h3>

        <div className="flex items-center gap-1.5 flex-wrap">
          {PLACES.map((p, idx) => {
            const active = idx === activePlace;
            return (
              <button
                key={p.name}
                type="button"
                onClick={() => setActivePlace(idx)}
                aria-pressed={active}
                className={`press-tactile cursor-pointer rounded-full px-3.5 py-1 font-sans-display type-sm font-medium transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                  active
                    ? "bg-[#0f0f0e] text-[#efece4]"
                    : "bg-[#e5e0d4] text-[#0f0f0e] hover:bg-[#d6d0c2]"
                }`}
              >
                {p.name.split(",")[0]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="stage-3d relative w-full h-[18rem] sm:h-[23rem] lg:h-[26rem] flex items-center justify-center overflow-visible">
        {PLACES.map((place, idx) => {
          const offset = idx - activePlace;
          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const translateX = offset * 48;
          const rotateY = Math.max(-30, Math.min(30, -offset * 22));
          const scale = isCenter ? 1 : Math.max(0.76, 0.88 - abs * 0.06);
          const opacity = abs > 2 ? 0 : isCenter ? 1 : abs === 1 ? 0.92 : 0.78;
          const zIndex = 20 - abs * 4;

          return (
            <button
              key={place.name}
              type="button"
              onClick={() => setActivePlace(idx)}
              aria-pressed={isCenter}
              aria-label={`focus ${place.name} (${place.years})`}
              style={{
                transform: `translate3d(${translateX}%, 0, 0) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex,
                transition: "transform 440ms var(--ease-out), opacity 320ms var(--ease-out)",
              }}
              className="group absolute w-[84%] sm:w-[68%] lg:w-[56%] h-full rounded-[24px] overflow-hidden bg-[#0a0a0c] border-0 p-0 text-left cursor-pointer shadow-[0_18px_38px_rgba(15,15,14,0.22)] outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e]"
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
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/92 via-black/52 to-transparent transition-opacity duration-250 ${
                  isCenter ? "opacity-100" : "opacity-0"
                }`}
              />
              <div
                data-theme="dark"
                aria-hidden={!isCenter}
                className={`absolute inset-x-5 sm:inset-x-7 bottom-5 sm:bottom-6 flex flex-wrap items-baseline justify-between gap-3 transition-opacity duration-250 ${
                  isCenter ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <span className="font-sans-display font-semibold text-[clamp(1.75rem,2.6vw,2.25rem)] leading-[1.05] tracking-[-0.03em] text-white">
                  {place.name}
                </span>
                <span className="font-serif-display font-light type-sub tabular-nums-strict text-[#efece4] shrink-0">
                  {place.years}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
});

const VisitsTriptych = memo(function VisitsTriptych() {
  const [activeVisit, setActiveVisit] = useState(1);

  return (
    <div style={{ contain: "layout style" }} className="flex flex-col gap-4 sm:gap-5">
      <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
        where i go
      </h3>

      <div className="stage-3d grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-center">
        {VISITS.map((v, idx) => {
          const isActive = idx === activeVisit;
          const rotY = isActive ? 0 : idx < activeVisit ? 10 : -10;
          const sc = isActive ? 1.03 : 0.96;

          return (
            <button
              key={v.city}
              type="button"
              onMouseEnter={() => setActiveVisit(idx)}
              onFocus={() => setActiveVisit(idx)}
              onClick={() => setActiveVisit(idx)}
              aria-pressed={isActive}
              style={{
                transform: `rotateY(${rotY}deg) scale(${sc})`,
                transition: "transform 380ms var(--ease-out)",
              }}
              className={`group relative aspect-[16/10] md:aspect-[4/3.4] rounded-[22px] overflow-hidden cursor-pointer text-left bg-[#0a0a0c] border-0 p-0 shadow-[0_14px_30px_rgba(15,15,14,0.18)] outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                isActive ? "z-10" : ""
              }`}
            >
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
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/92 via-black/56 to-transparent"
              />
              <div data-theme="dark" className="absolute inset-x-5 bottom-4 flex flex-col gap-0.5">
                <span className="font-sans-display font-semibold text-[clamp(1.75rem,2.2vw,2rem)] leading-[1.06] tracking-[-0.03em] text-white">
                  {v.city}
                </span>
                <span className="font-serif-body type-body text-[#efece4]">
                  {v.region}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
});

const GamesShowcase = memo(function GamesShowcase() {
  const bandRef = useRef<HTMLDivElement>(null);
  const [activeGame, setActiveGame] = useState(0);

  useGSAP(
    () => {
      const el = bandRef.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        let inView = false;
        let lastGame = 0;
        let elTop = 0;
        let elH = 420;
        let vh = window.innerHeight || 900;

        const measure = () => {
          vh = window.innerHeight || 900;
          const r = el.getBoundingClientRect();
          elTop = r.top + window.scrollY;
          elH = Math.max(1, r.height);
        };
        measure();

        const stopVis = observeInView(
          el,
          (vis) => {
            inView = vis;
            if (vis) measure();
          },
          "40px 0px",
        );

        const stopScroll = subscribeScroll((y) => {
          if (!inView) return;
          const start = elTop - vh * 0.78;
          const end = elTop + elH - vh * 0.22;
          const p = Math.max(0, Math.min(1, (y - start) / Math.max(1, end - start)));
          const count = GAMES_PLAYED.length;
          const next = Math.min(count - 1, Math.floor(p * count));
          if (next !== lastGame) {
            lastGame = next;
            setActiveGame(next);
          }
        });

        window.addEventListener("resize", measure, { passive: true });
        return () => {
          stopVis();
          stopScroll();
          window.removeEventListener("resize", measure);
        };
      });
    },
    { scope: bandRef },
  );

  return (
    <div ref={bandRef} style={{ contain: "layout style" }} className="flex flex-col gap-4 sm:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
          games i play
        </h3>

        <div className="hidden md:flex items-center gap-1.5" aria-hidden="true">
          {GAMES_PLAYED.map((g, idx) => (
            <span
              key={g.title}
              className={`h-1.5 w-6 rounded-full origin-center transition-[transform,background-color] duration-300 ${
                idx === activeGame ? "scale-x-100 bg-[#0f0f0e]" : "scale-x-[0.38] bg-[#0f0f0e]/22"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="stage-3d grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 pt-3">
        {GAMES_PLAYED.map((g, idx) => {
          const isActive = idx === activeGame;
          const dir = idx < activeGame ? 1 : -1;
          const tf = isActive
            ? "translate3d(0, -8px, 0) rotateY(0deg) scale(1.045)"
            : `translate3d(0, 4px, 0) rotateY(${dir * 10}deg) scale(0.95)`;

          return (
            <button
              key={g.title}
              type="button"
              onMouseEnter={() => setActiveGame(idx)}
              onFocus={() => setActiveGame(idx)}
              onClick={() => setActiveGame(idx)}
              aria-pressed={isActive}
              style={{
                transform: tf,
                transition: "transform 400ms var(--ease-out)",
              }}
              className={`group relative aspect-[4/4.6] sm:aspect-[4/4.8] overflow-hidden rounded-[22px] bg-[#0a0a0c] border-0 p-0 cursor-pointer text-left shadow-[0_14px_30px_rgba(15,15,14,0.18)] outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                isActive ? "z-10" : ""
              }`}
            >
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
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
              />
              <div data-theme="dark" className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5">
                <span className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white leading-tight block">
                  {g.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
});

const ArcadeCard = memo(function ArcadeCard({ game }: { game: (typeof ARCADE_GAMES)[number] }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const playPreview = () => {
    if (document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const vid = videoRef.current;
    if (!vid) return;
    if (!vid.getAttribute("src")) {
      vid.src = game.video;
    }
    vid.play().catch(() => {});
  };

  const pausePreview = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (!vid.paused) vid.pause();
    if (vid.getAttribute("src")) {
      vid.removeAttribute("src");
      vid.load();
    }
  };

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) pausePreview();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      pausePreview();
    };
  }, []);

  return (
    <li
      data-arcade-card
      onMouseEnter={playPreview}
      onMouseLeave={pausePreview}
      onFocus={playPreview}
      onBlur={pausePreview}
      className="shrink-0 snap-start w-[78vw] sm:w-auto flex"
    >
      <div className="glass-card-isolate group relative w-full aspect-[16/10] rounded-[20px] overflow-hidden bg-[#0a0a0c] shadow-[0_12px_26px_rgba(15,15,14,0.14)] transition-transform duration-200 hover:-translate-y-1">
        <video
          ref={videoRef}
          poster={game.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={game.alt}
          className="absolute inset-0 size-full object-cover photo-zoom"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/44 via-black/14 to-transparent"
        />

        <div data-theme="dark" data-glisse-refraction="off" className="absolute inset-x-2.5 bottom-2.5 z-10">
          <Glass
            variant="clear"
            data-glisse-refraction="off"
            style={
              {
                borderRadius: 14,
                padding: "6px 8px 6px 12px",
                "--lg-glass-clear": "rgb(14 14 18 / 0.44)",
                "--lg-blur": "1.25px",
                "--lg-saturate": 1.9,
                "--lg-rim-shine": 1,
              } as React.CSSProperties
            }
            className="flex items-center justify-between gap-2"
          >
            <a
              href={game.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans-display font-semibold type-sm text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] truncate hover:underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {game.title}
            </a>
            <a
              href={game.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`play ${game.title}`}
              className="group/play press-tactile inline-flex shrink-0 items-center gap-1 rounded-full bg-[#efece4] text-[#0a0a0c] hover:bg-white px-3 py-1 font-sans-display font-semibold type-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>play</span>
              <span className="size-3.5 inline-flex items-center justify-center transition-transform duration-150 group-hover/play:translate-x-0.5 group-hover/play:-translate-y-0.5">
                <ArrowUpRightIcon />
              </span>
            </a>
          </Glass>
        </div>
      </div>
    </li>
  );
});

export function LifeSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cleanups: (() => void)[] = [];
        const heading = root.querySelector<HTMLElement>("[data-life-heading]");
        const rule = root.querySelector<HTMLElement>("[data-life-rule]");
        const subHeadings = root.querySelectorAll<HTMLElement>("[data-life-sub]");
        const arcadeCards = root.querySelectorAll<HTMLElement>("[data-arcade-card]");
        const activeSplits = new Set<SplitText>();

        if (heading) {
          const s = SplitText.create(heading, { type: "words", mask: "words" });
          activeSplits.add(s);
          gsap.set(s.words, { yPercent: 112, rotateX: -65, opacity: 0 });
          cleanups.push(
            onEnterOnce(heading, () => {
              gsap.to(s.words, {
                yPercent: 0,
                rotateX: 0,
                opacity: 1,
                duration: 0.68,
                stagger: 0.05,
                ease: "editorial",
                onComplete: () => {
                  s.revert();
                  activeSplits.delete(s);
                },
              });
            }),
          );
        }

        if (rule) {
          gsap.set(rule, { scaleX: 0 });
          cleanups.push(
            onEnterOnce(rule, () => {
              gsap.to(rule, { scaleX: 1, duration: 0.75, ease: "editorial", clearProps: "transform" });
            }),
          );
        }

        subHeadings.forEach((el) => {
          const s = SplitText.create(el, { type: "words", mask: "words" });
          activeSplits.add(s);
          gsap.set(s.words, { yPercent: 105, opacity: 0 });
          cleanups.push(
            onEnterOnce(el, () => {
              gsap.to(s.words, {
                yPercent: 0,
                opacity: 1,
                duration: 0.52,
                stagger: 0.04,
                ease: "editorial",
                onComplete: () => {
                  s.revert();
                  activeSplits.delete(s);
                },
              });
            }),
          );
        });

        if (arcadeCards.length) {
          cleanups.push(
            onEnterOnce(arcadeCards[0], () => {
              gsap.fromTo(
                arcadeCards,
                { y: 16, opacity: 0.72 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.5,
                  stagger: { amount: 0.2, from: "start" },
                  ease: "editorial",
                  force3D: true,
                  clearProps: "transform,opacity",
                },
              );
            }),
          );
        }

        return () => {
          cleanups.forEach((fn) => fn());
          activeSplits.forEach((s) => s.revert());
          activeSplits.clear();
        };
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="life"
      data-chapter="life"
      data-theme="light"
      aria-labelledby="life-heading"
      className="relative starlight-chapter py-10 sm:py-16 overflow-x-clip"
    >
      <div className="site-container flex flex-col gap-9 sm:gap-12">
        <div className="flex flex-col gap-2.5 sm:gap-3.5">
          <h2 id="life-heading" data-life-heading className="section-heading text-[#0f0f0e]">
            life
          </h2>
          <span data-life-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        <PlacesCoverFlow />
        <VisitsTriptych />
        <InteractiveDesk3D />
        <GamesShowcase />

        <div className="flex flex-col gap-4 sm:gap-5" style={{ contain: "layout style" }}>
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
    </section>
  );
}
