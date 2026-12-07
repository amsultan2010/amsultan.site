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

        // Safe full-bleed parallax with smooth scrub damping
        gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((img, idx) => {
          const shift = idx % 2 === 0 ? 5 : -5;
          gsap.fromTo(
            img,
            { scale: 1.18, yPercent: -shift },
            {
              scale: 1.18,
              yPercent: shift,
              ease: "none",
              force3D: true,
              scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-poster-reveal]").forEach((card, idx) => {
          gsap.fromTo(
            card,
            { clipPath: "inset(14% 0% 0% 0% round 22px)", opacity: 0.65 },
            {
              clipPath: "inset(0% 0% 0% 0% round 22px)",
              opacity: 1,
              duration: 0.75,
              delay: idx * 0.05,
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
      className="relative starlight-chapter py-24 sm:py-32 overflow-hidden"
    >
      <div className="site-container flex flex-col gap-16 sm:gap-20">
        <div className="flex flex-col gap-4">
          <h2 id="life-heading" data-life-heading className="section-heading text-[#0f0f0e]">
            life
          </h2>
          <span data-life-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        {/* Where I've Lived — Edge-to-edge full-bleed skyline postcards with clear Liquid Glass captions */}
        <div className="flex flex-col gap-6">
          <h3 className="font-sans-display font-semibold text-[1.45rem] tracking-[-0.025em] text-[#0f0f0e]">
            where i&apos;ve lived
          </h3>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PLACES.map((place) => (
              <li
                key={place.name}
                className="relative rounded-[24px] overflow-hidden aspect-[4/4.6] border border-[#0f0f0e]/18 bg-[#121215] shadow-[0_18px_40px_rgba(15,15,14,0.12)]"
              >
                <img
                  data-parallax-img
                  decoding="async"
                  src={place.image}
                  width={place.width}
                  height={place.height}
                  alt={place.alt}
                  className="absolute inset-0 size-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/75 via-black/32 to-transparent"
                />
                <div data-theme="dark" className="absolute inset-x-3 bottom-3">
                  <Glass
                    variant="clear"
                    style={{ borderRadius: 18, padding: "11px 15px" }}
                    className="flex flex-col gap-0.5"
                  >
                    <span className="font-sans-display font-semibold text-[1rem] leading-tight text-white">
                      {place.name}
                    </span>
                    <span className="font-serif-body text-[0.9rem] tabular-nums-strict text-white/86">
                      {place.years}
                    </span>
                  </Glass>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Where You Can Find Me Besides Riyadh */}
        <div className="flex flex-col gap-6">
          <h3 className="font-sans-display font-semibold text-[1.45rem] tracking-[-0.025em] text-[#0f0f0e]">
            where you can find me besides riyadh
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {VISITS.map((v) => (
              <li
                key={v.city}
                className="relative rounded-[24px] overflow-hidden aspect-[16/10.5] border border-[#0f0f0e]/18 bg-[#121215] shadow-[0_16px_36px_rgba(15,15,14,0.1)]"
              >
                <img
                  data-parallax-img
                  decoding="async"
                  src={v.image}
                  width={v.width}
                  height={v.height}
                  alt={v.alt}
                  className="absolute inset-0 size-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/72 via-black/28 to-transparent"
                />
                <div data-theme="dark" className="absolute inset-x-3 bottom-3">
                  <Glass
                    variant="clear"
                    style={{ borderRadius: 16, padding: "10px 15px" }}
                    className="flex items-baseline justify-between gap-2"
                  >
                    <span className="font-sans-display font-semibold text-[1.02rem] text-white">{v.city}</span>
                    <span className="font-serif-body text-[0.9rem] text-white/85">{v.region}</span>
                  </Glass>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Games I Play */}
        <div className="flex flex-col gap-6">
          <h3 className="font-sans-display font-semibold text-[1.45rem] tracking-[-0.025em] text-[#0f0f0e]">
            games i play
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {GAMES_PLAYED.map((g) => {
              const spanClass =
                g.layout === "wide"
                  ? "md:col-span-8 aspect-[16/8]"
                  : g.layout === "tall"
                    ? "md:col-span-4 md:row-span-2 aspect-[4/5] md:aspect-auto md:h-full"
                    : "md:col-span-4 aspect-[16/10]";
              return (
                <li
                  key={g.title}
                  data-poster-reveal
                  className={`relative rounded-[22px] overflow-hidden border border-[#0f0f0e]/18 bg-[#121215] ${spanClass}`}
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
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/68 via-black/24 to-transparent"
                  />
                  <div data-theme="dark" className="absolute left-3 bottom-3">
                    <Glass
                      variant="clear"
                      style={{ borderRadius: 999, padding: "6px 14px" }}
                      className="font-sans-display font-semibold text-[0.95rem] text-white"
                    >
                      {g.title}
                    </Glass>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Stupid Games I Made */}
        <div className="flex flex-col gap-6">
          <h3 className="font-sans-display font-semibold text-[1.45rem] tracking-[-0.025em] text-[#0f0f0e]">
            stupid games i made
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ARCADE_GAMES.map((game) => (
              <li
                key={game.title}
                data-arcade-card
                className="group relative rounded-[24px] overflow-hidden border border-[#0f0f0e]/18 bg-[#121215] shadow-[0_14px_32px_rgba(15,15,14,0.1)]"
              >
                <div className="relative aspect-[16/10.5] overflow-hidden bg-[#0a0a0c]">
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
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/68 to-transparent"
                  />
                  <div
                    data-theme="dark"
                    className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2"
                  >
                    <a
                      href={game.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-sans-display font-semibold text-[0.98rem] text-white truncate drop-shadow-sm hover:underline underline-offset-4"
                    >
                      {game.title}
                    </a>
                    <Button
                      variant="glass"
                      size="sm"
                      icon={<ArrowUpRightIcon />}
                      onClick={() => window.open(game.href, "_blank", "noopener,noreferrer")}
                      aria-label={`play ${game.title}`}
                      className="font-sans-display shrink-0"
                    >
                      play
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
