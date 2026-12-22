import { useRef, useState } from "react";
import { SegmentedControl } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { InteractiveDesk3D } from "@/components/InteractiveDesk3D";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { ARCADE_GAMES, GAMES_PLAYED, PLACES, VISITS } from "@/data/portfolio";
import { gsap, SplitText, useGSAP } from "@/lib/motion";

const PLACE_SEGMENT_ITEMS = PLACES.map((p, idx) => ({
  value: String(idx),
  label: p.name.split(",")[0] ?? p.name,
}));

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
      <Tilt3DCard className="w-full" options={{ maxTilt: 9, maxShift: 6, hoverScale: 1.03 }}>
        <div className="glass-card-isolate group relative rounded-[20px] overflow-hidden bg-[#0a0a0c] shadow-[0_18px_36px_rgba(15,15,14,0.16)]">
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
  const [activePlace, setActivePlace] = useState("3"); // default: riyadh (current)
  const [activeVisit, setActiveVisit] = useState(1); // default: center houston
  const [activeGame, setActiveGame] = useState(0); // default: ssbu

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
          const coverflow = root.querySelector<HTMLElement>("[data-places-coverflow]");
          const triptych = root.querySelector<HTMLElement>("[data-visits-triptych]");
          const blades = root.querySelector<HTMLElement>("[data-games-blades]");
          const arcadeCards = root.querySelectorAll<HTMLElement>("[data-arcade-card]");
          const splits: SplitText[] = [];

          if (heading) {
            const s = SplitText.create(heading, { type: "words", mask: "words" });
            splits.push(s);
            gsap.from(s.words, {
              yPercent: 112,
              rotateX: -65,
              opacity: 0,
              duration: 0.72,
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

          // Scrubbed 3D depth pitch on Cover-Flow, Triptych, and Expanding Blades
          [coverflow, triptych, blades].forEach((stage) => {
            if (!stage) return;
            gsap.fromTo(
              stage,
              { rotateX: desktop ? 10 : 4, y: desktop ? 36 : 16 },
              {
                rotateX: 0,
                y: 0,
                ease: "none",
                force3D: "auto",
                scrollTrigger: {
                  trigger: stage,
                  start: "top 95%",
                  end: "top 40%",
                  scrub: true,
                },
              },
            );
          });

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

  const placeIdx = Number(activePlace) || 0;

  return (
    <section
      ref={sectionRef}
      id="life"
      data-chapter="life"
      data-theme="light"
      aria-labelledby="life-heading"
      className="relative starlight-chapter py-12 sm:py-22 overflow-x-clip"
    >
      <div className="site-container stage-3d flex flex-col">
        <div className="flex flex-col gap-3 sm:gap-4 mb-8 sm:mb-12">
          <h2 id="life-heading" data-life-heading className="section-heading text-[#0f0f0e]">
            life
          </h2>
          <span data-life-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-14 sm:gap-20">
          {/* Band 1: Where I've Lived — Full-Width Interactive 3D Cover-Flow Carousel + Glisse SegmentedControl */}
          <div className="flex flex-col gap-5 sm:gap-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
                where i&apos;ve lived
              </h3>
              <div data-glisse-refraction="off" className="max-w-full overflow-x-auto no-scrollbar">
                <SegmentedControl
                  aria-label="cities where i have lived"
                  items={PLACE_SEGMENT_ITEMS}
                  value={activePlace}
                  onValueChange={setActivePlace}
                />
              </div>
            </div>

            <div
              data-places-coverflow
              className="stage-3d relative w-full h-[21rem] sm:h-[29rem] lg:h-[33rem] flex items-center justify-center overflow-visible"
            >
              {PLACES.map((place, idx) => {
                const offset = idx - placeIdx;
                const abs = Math.abs(offset);
                const isCenter = offset === 0;
                const translateX = offset * 48;
                const translateZ = isCenter ? 40 : -110 - abs * 65;
                const rotateY = Math.max(-36, Math.min(36, -offset * 26));
                const scale = isCenter ? 1 : Math.max(0.76, 0.88 - abs * 0.06);
                const opacity = abs > 2 ? 0 : isCenter ? 1 : abs === 1 ? 0.92 : 0.78;
                const zIndex = 20 - abs * 4;

                return (
                  <button
                    key={place.name}
                    type="button"
                    onClick={() => setActivePlace(String(idx))}
                    aria-pressed={isCenter}
                    aria-label={`focus ${place.name} (${place.years})`}
                    style={{
                      transform: `translate3d(${translateX}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                      opacity,
                      zIndex,
                      transition:
                        "transform 540ms var(--ease-out), opacity 360ms var(--ease-out), box-shadow 420ms var(--ease-out)",
                    }}
                    className={`plane-3d absolute w-[88%] sm:w-[66%] lg:w-[58%] h-full rounded-[26px] overflow-hidden cursor-pointer text-left bg-[#0a0a0c] border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                      isCenter
                        ? "shadow-[0_36px_80px_rgba(15,15,14,0.34)]"
                        : "shadow-[0_18px_36px_rgba(15,15,14,0.18)]"
                    }`}
                  >
                    <img
                      loading="lazy"
                      decoding="async"
                      src={place.image}
                      width={place.width}
                      height={place.height}
                      alt={place.alt}
                      className="absolute inset-0 size-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/82 via-black/32 to-transparent"
                    />
                    <div
                      data-theme="dark"
                      className={`absolute inset-x-5 bottom-5 sm:inset-x-7 sm:bottom-6 flex flex-wrap items-baseline justify-between gap-3 transition-opacity duration-300 ${
                        isCenter ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <span className="font-sans-display font-semibold text-[clamp(1.75rem,2.8vw,2.45rem)] leading-[1.06] tracking-[-0.03em] text-white">
                        {place.name}
                      </span>
                      <span className="font-serif-body type-sub tabular-nums-strict text-[#efece4]">
                        {place.years}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Band 2: Where I Go — Full-Width 3D Tilted Panoramic Postcard Triptych */}
          <div className="flex flex-col gap-5 sm:gap-7">
            <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
              where i go
            </h3>

            <div
              data-visits-triptych
              className="stage-3d grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7 items-stretch"
            >
              {VISITS.map((v, idx) => {
                const isActive = idx === activeVisit;
                const defaultAngle = idx === 0 ? 13 : idx === 2 ? -13 : 0;
                const rotY = isActive ? 0 : defaultAngle;
                const tz = isActive ? 34 : -24;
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
                      transform: `translate3d(0, 0, ${tz}px) rotateY(${rotY}deg) scale(${sc})`,
                      transition: "transform 440ms var(--ease-out), box-shadow 360ms var(--ease-out)",
                    }}
                    className={`plane-3d group relative aspect-[16/10] md:aspect-[4/4.3] rounded-[24px] overflow-hidden cursor-pointer text-left bg-[#0a0a0c] border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                      isActive
                        ? "shadow-[0_32px_70px_rgba(15,15,14,0.3)] z-10"
                        : "shadow-[0_14px_32px_rgba(15,15,14,0.16)]"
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
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/92 via-black/56 to-transparent"
                    />
                    <div
                      data-theme="dark"
                      className="absolute inset-x-5 bottom-5 flex flex-col gap-0.5"
                    >
                      <span className="font-sans-display font-semibold text-[clamp(1.75rem,2.4vw,2.1rem)] leading-[1.06] tracking-[-0.03em] text-white">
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

          {/* Band 3: Open Interactive 3D Floating Object Desk */}
          <InteractiveDesk3D />

          {/* Band 4: Games I Play — Full-Width Interactive 3D Expanding Widescreen Cinema Blades */}
          <div className="flex flex-col gap-5 sm:gap-7">
            <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
              games i play
            </h3>

            <div
              data-games-blades
              className="stage-3d flex flex-col md:flex-row gap-3.5 sm:gap-4 md:h-[27rem] lg:h-[30rem]"
            >
              {GAMES_PLAYED.map((g, idx) => {
                const isActive = idx === activeGame;
                const dir = idx < activeGame ? 1 : -1;
                const bladeTransform = isActive
                  ? "translate3d(0, 0, 22px) rotateY(0deg)"
                  : `translate3d(0, 0, -18px) rotateY(${dir * 9}deg)`;

                return (
                  <button
                    key={g.title}
                    type="button"
                    onMouseEnter={() => setActiveGame(idx)}
                    onFocus={() => setActiveGame(idx)}
                    onClick={() => setActiveGame(idx)}
                    aria-pressed={isActive}
                    style={{
                      flexGrow: isActive ? 3.5 : 1,
                      flexBasis: 0,
                      transform: bladeTransform,
                    }}
                    className={`game-blade plane-3d group relative overflow-hidden rounded-[24px] bg-[#0a0a0c] border-0 p-0 cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                      isActive
                        ? "min-h-[14rem] md:min-h-0 shadow-[0_28px_64px_rgba(15,15,14,0.28)]"
                        : "min-h-[5.25rem] md:min-h-0 shadow-[0_12px_26px_rgba(15,15,14,0.14)]"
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
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/92 via-black/56 to-transparent"
                    />
                    <div
                      data-theme="dark"
                      className="absolute inset-x-5 bottom-6 sm:bottom-8 flex items-end justify-between gap-3"
                    >
                      <span
                        className={`font-sans-display font-semibold tracking-[-0.03em] text-white leading-none transition-opacity duration-200 ${
                          isActive
                            ? "text-[clamp(1.75rem,3vw,2.6rem)] opacity-100"
                            : "type-sub opacity-92"
                        }`}
                      >
                        {g.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Band 5: Random Games I Made — Live Hover Video 3D Arcade Shelf */}
          <div className="flex flex-col gap-5 sm:gap-6">
            <div className="flex items-center justify-between gap-3">
              <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
                random games i made
              </h3>
              <span className="sm:hidden font-sans-display type-sm font-medium text-[#4a4843]">
                swipe →
              </span>
            </div>

            <ul className="-mx-4 px-4 scroll-px-4 flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-4 no-scrollbar pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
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
