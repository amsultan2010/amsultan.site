import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Button, Glass } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { ARCADE_GAMES, GAMES_PLAYED, PLACES, VISITS } from "@/data/portfolio";
import { attachSpringTilt } from "@/lib/springs";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function LifeSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = sectionRef.current?.querySelector<HTMLElement>("[data-life-heading]");
        const rule = sectionRef.current?.querySelector<HTMLElement>("[data-life-rule]");
        let split: SplitText | null = null;

        if (heading) {
          split = new SplitText(heading, { type: "words", mask: "words" });
          gsap.from(split.words, {
            yPercent: 108,
            opacity: 0,
            duration: 0.58,
            stagger: 0.05,
            ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 90%", once: true },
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
              scrollTrigger: { trigger: rule, start: "top 90%", once: true },
            },
          );
        }

        gsap.utils.toArray<HTMLElement>("[data-poster-reveal]").forEach((card, idx) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              delay: idx * 0.04,
              ease: "power3.out",
              scrollTrigger: { trigger: card, start: "top 88%", once: true },
            },
          );
        });

        return () => split?.revert();
      });
    },
    { scope: sectionRef },
  );

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const videos = [...root.querySelectorAll<HTMLVideoElement>("[data-arcade-loop]")];
    if (!videos.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videos.forEach((v) => v.pause());
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            const p = video.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      { rootMargin: "120px 0px", threshold: 0.05 },
    );

    videos.forEach((v) => observer.observe(v));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const cards = [...root.querySelectorAll<HTMLElement>("[data-arcade-card]")];
    const cleanups = cards.map((el) =>
      attachSpringTilt(el, {
        maxTilt: 4.5,
        maxShift: 4,
        hoverScale: 1.022,
        pressScale: 0.968,
        omega: 23,
        zeta: 0.66,
      }),
    );
    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <section
      ref={sectionRef}
      id="life"
      data-chapter="life"
      data-theme="light"
      data-glisse-refraction="off"
      aria-labelledby="life-heading"
      className="relative starlight-chapter py-12 sm:py-28 overflow-hidden"
    >
      <div className="site-container flex flex-col">
        <div className="flex flex-col gap-2.5 sm:gap-4 mb-5 sm:mb-9">
          <h2 id="life-heading" data-life-heading className="section-heading text-[#0f0f0e]">
            life
          </h2>
          <span data-life-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-8 sm:gap-16">
          {/* Where I've Lived — Compact 2x2 mobile grid / 4-col desktop */}
          <div className="flex flex-col gap-3.5 sm:gap-6">
            <h3 className="font-sans-display font-semibold text-[1.15rem] sm:text-[1.45rem] tracking-[-0.025em] text-[#0f0f0e]">
              where i&apos;ve lived
            </h3>
            <ol className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
              {PLACES.map((place) => (
                <li
                  key={place.name}
                  className="group relative rounded-[20px] sm:rounded-[26px] overflow-hidden aspect-[4/4.05] sm:aspect-[4/4.6] border border-[#0f0f0e]/18 bg-[#121215] shadow-[0_10px_24px_rgba(15,15,14,0.1)]"
                >
                  <img
                    decoding="async"
                    src={place.image}
                    width={place.width}
                    height={place.height}
                    alt={place.alt}
                    className="absolute inset-0 size-full object-cover photo-zoom"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-black/78 via-black/34 to-transparent"
                  />
                  <div data-theme="dark" className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3">
                    <Glass
                      variant="clear"
                      style={{ borderRadius: 15 }}
                      className="flex flex-col gap-0.5 px-2.5 py-2 sm:px-4 sm:py-2.5"
                    >
                      <span className="font-sans-display font-semibold text-[0.82rem] sm:text-[1rem] leading-tight text-white truncate">
                        {place.name}
                      </span>
                      <span className="font-serif-body text-[0.72rem] sm:text-[0.9rem] tabular-nums-strict text-white/86 truncate">
                        {place.years}
                      </span>
                    </Glass>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Where You Can Find Me Besides Riyadh — Compact single-row 3-col grid on mobile */}
          <div className="flex flex-col gap-3 sm:gap-6">
            <h3 className="font-sans-display font-semibold text-[1.06rem] sm:text-[1.45rem] tracking-[-0.025em] text-[#0f0f0e]">
              where you can find me besides riyadh
            </h3>
            <ul className="grid grid-cols-3 gap-2 sm:gap-5">
              {VISITS.map((v) => (
                <li
                  key={v.city}
                  className="group relative rounded-[18px] sm:rounded-[26px] overflow-hidden aspect-[4/4.35] sm:aspect-[16/10.5] border border-[#0f0f0e]/18 bg-[#121215] shadow-[0_10px_22px_rgba(15,15,14,0.09)]"
                >
                  <img
                    decoding="async"
                    src={v.image}
                    width={v.width}
                    height={v.height}
                    alt={v.alt}
                    className="absolute inset-0 size-full object-cover photo-zoom"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-28 bg-gradient-to-t from-black/78 via-black/32 to-transparent"
                  />
                  <div data-theme="dark" className="absolute inset-x-1.5 bottom-1.5 sm:inset-x-3 sm:bottom-3">
                    <Glass
                      variant="clear"
                      style={{ borderRadius: 13 }}
                      className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0 sm:gap-2 px-2 py-1.5 sm:px-4 sm:py-2.5"
                    >
                      <span className="font-sans-display font-semibold text-[0.72rem] sm:text-[1.02rem] leading-tight text-white truncate">
                        {v.city}
                      </span>
                      <span className="font-serif-body text-[0.62rem] sm:text-[0.9rem] leading-tight text-white/82 truncate">
                        {v.region}
                      </span>
                    </Glass>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Games I Play — Compact 2-col bento on mobile / 12-col editorial bento on desktop */}
          <div className="flex flex-col gap-3.5 sm:gap-6">
            <h3 className="font-sans-display font-semibold text-[1.15rem] sm:text-[1.45rem] tracking-[-0.025em] text-[#0f0f0e]">
              games i play
            </h3>
            <ul className="grid grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-5">
              {GAMES_PLAYED.map((g) => {
                const spanClass =
                  g.layout === "wide"
                    ? "col-span-1 md:col-span-8 aspect-[4/3.1] md:aspect-[16/8]"
                    : g.layout === "tall"
                      ? "col-span-1 md:col-span-4 md:row-span-2 aspect-[4/3.1] md:aspect-auto md:h-full"
                      : "col-span-1 md:col-span-4 aspect-[4/3.1] md:aspect-[16/10]";
                return (
                  <li
                    key={g.title}
                    data-poster-reveal
                    className={`relative rounded-[20px] sm:rounded-[26px] overflow-hidden border border-[#0f0f0e]/18 bg-[#121215] ${spanClass}`}
                  >
                    <img
                      decoding="async"
                      src={g.image}
                      width={g.width}
                      height={g.height}
                      alt={g.alt}
                      className="absolute inset-0 size-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-24 bg-gradient-to-t from-black/72 via-black/26 to-transparent"
                    />
                    <div data-theme="dark" className="absolute left-2 bottom-2 sm:left-3 sm:bottom-3 max-w-[calc(100%-1rem)]">
                      <Glass
                        variant="clear"
                        style={{ borderRadius: 999 }}
                        className="font-sans-display font-semibold text-[0.74rem] sm:text-[0.95rem] text-white truncate px-2.5 py-1 sm:px-3.5 sm:py-1.5"
                      >
                        {g.title}
                      </Glass>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Random Games I Made — Compact 2x2 mobile grid / 4-col desktop */}
          <div className="flex flex-col gap-3.5 sm:gap-6">
            <h3 className="font-sans-display font-semibold text-[1.15rem] sm:text-[1.45rem] tracking-[-0.025em] text-[#0f0f0e]">
              random games i made
            </h3>
            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
              {ARCADE_GAMES.map((game) => (
                <li
                  key={game.title}
                  data-arcade-card
                  className="group relative rounded-[20px] sm:rounded-[26px] overflow-hidden border border-[#0f0f0e]/18 bg-[#121215] shadow-[0_10px_24px_rgba(15,15,14,0.1)]"
                >
                  <div className="relative aspect-[4/3.6] sm:aspect-[16/10.5] overflow-hidden bg-[#0a0a0c]">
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
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/78 via-black/32 to-transparent"
                    />
                    <div
                      data-theme="dark"
                      className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 flex items-center justify-between gap-1.5 sm:gap-2"
                    >
                      <a
                        href={game.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-sans-display font-semibold text-[0.76rem] sm:text-[0.98rem] leading-tight text-white truncate drop-shadow-sm hover:underline underline-offset-4"
                      >
                        {game.title}
                      </a>
                      <span className="inline-flex sm:hidden shrink-0">
                        <Button
                          variant="glass"
                          size="sm"
                          icon={<ArrowUpRightIcon />}
                          onClick={() => window.open(game.href, "_blank", "noopener,noreferrer")}
                          aria-label={`play ${game.title}`}
                        />
                      </span>
                      <span className="hidden sm:inline-flex shrink-0">
                        <Button
                          variant="glass"
                          size="sm"
                          icon={<ArrowUpRightIcon />}
                          onClick={() => window.open(game.href, "_blank", "noopener,noreferrer")}
                          aria-label={`play ${game.title}`}
                          className="font-sans-display"
                        >
                          play
                        </Button>
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
