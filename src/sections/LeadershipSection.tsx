import { useRef } from "react";
import { Glass } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticCopy } from "@/components/KineticNumber";
import { OTHER_LEADERSHIP, Z_COMBINATOR } from "@/data/portfolio";
import { animateKineticNumbers } from "@/lib/kinetic";
import { gsap, SplitText, useGSAP } from "@/lib/motion";

export function LeadershipSection() {
  const sectionRef = useRef<HTMLElement>(null);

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

          const heading = root.querySelector<HTMLElement>("[data-lead-heading]");
          const rule = root.querySelector<HTMLElement>("[data-lead-rule]");
          const zcCard = root.querySelector<HTMLElement>("[data-zc-card]");
          const zcGridBg = root.querySelector<HTMLElement>("[data-zc-grid-bg]");
          const zcImg = root.querySelector<HTMLElement>("[data-zc-img]");
          const zcGlassFloat = root.querySelector<HTMLElement>("[data-zc-glass-float]");
          const lede = root.querySelector<HTMLElement>("[data-zc-lede]");
          const zcTracks = root.querySelectorAll<HTMLElement>("[data-zc-track]");
          const zcNums = root.querySelectorAll<HTMLElement>("[data-zc-num]");
          const secondaryWrap = root.querySelector<HTMLElement>("[data-lead-secondary]");
          const secondaryCards = root.querySelectorAll<HTMLElement>("[data-lead-card]");
          const splits: SplitText[] = [];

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

          // Z Combinator flagship: 3-plane architectural parallax (purple grid, photo, floating glass)
          if (zcCard) {
            if (zcGridBg) {
              gsap.fromTo(
                zcGridBg,
                { y: -32 },
                {
                  y: 32,
                  ease: "none",
                  force3D: true,
                  scrollTrigger: {
                    trigger: zcCard,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }

            if (zcImg) {
              gsap.fromTo(
                zcImg,
                { scale: 1.18, yPercent: -8 },
                {
                  scale: 1.06,
                  yPercent: 8,
                  ease: "none",
                  force3D: true,
                  scrollTrigger: {
                    trigger: zcCard,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }

            if (zcGlassFloat && desktop) {
              gsap.fromTo(
                zcGlassFloat,
                { y: 24 },
                {
                  y: -18,
                  ease: "none",
                  force3D: true,
                  scrollTrigger: {
                    trigger: zcCard,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }
          }

          if (lede) {
            const s = SplitText.create(lede, { type: "lines", mask: "lines" });
            splits.push(s);
            gsap.from(s.lines, {
              yPercent: 108,
              opacity: 0,
              duration: 0.68,
              stagger: 0.075,
              ease: "editorial",
              scrollTrigger: { trigger: lede, start: "top 88%", once: true },
            });
          }

          if (zcNums.length) {
            gsap.from(zcNums, {
              yPercent: 52,
              opacity: 0,
              scale: 0.9,
              duration: 0.6,
              stagger: 0.08,
              ease: "editorial",
              scrollTrigger: { trigger: zcNums[0], start: "top 88%", once: true },
            });
          }

          if (zcTracks.length) {
            gsap.from(zcTracks, {
              y: gsap.utils.distribute({ base: 18, amount: 22, from: "start" }),
              opacity: 0.25,
              duration: 0.62,
              stagger: 0.09,
              ease: "editorial",
              scrollTrigger: { trigger: zcTracks[0], start: "top 88%", once: true },
            });
          }

          // Secondary leadership cards: subtle asymmetric vertical depth planes on desktop
          if (desktop && secondaryWrap && secondaryCards.length === 2) {
            gsap.fromTo(
              secondaryCards[0],
              { y: 16 },
              {
                y: -14,
                ease: "none",
                force3D: true,
                scrollTrigger: {
                  trigger: secondaryWrap,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
            gsap.fromTo(
              secondaryCards[1],
              { y: 46 },
              {
                y: -26,
                ease: "none",
                force3D: true,
                scrollTrigger: {
                  trigger: secondaryWrap,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }

          animateKineticNumbers(root, { duration: 1.0, stagger: 0.08 });

          return () => splits.forEach((s) => s.revert());
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="leadership"
      data-chapter="leadership"
      data-theme="light"
      aria-labelledby="leadership-heading"
      className="relative starlight-chapter py-9 sm:py-20 overflow-x-clip"
    >
      <div className="site-container flex flex-col gap-6 sm:gap-10">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="leadership-heading" data-lead-heading className="section-heading text-[#0f0f0e]">
            leadership
          </h2>
          <span data-lead-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        {/* Flagship Z Combinator Spread */}
        <article
          id={Z_COMBINATOR.id}
          data-zc-card
          className="rounded-[26px] overflow-hidden border-2 border-[#0f0f0e] bg-white shadow-[0.45rem_0.45rem_0_#0f0f0e]"
        >
          {/* Vibrant purple architectural grid + edge-to-edge presentation photo */}
          <div className="relative overflow-hidden bg-[#5e0fea] grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div
              data-zc-grid-bg
              aria-hidden="true"
              className="zc-grid-surface pointer-events-none absolute -inset-y-12 inset-x-0 z-0 will-change-transform"
            />

            <div className="lg:col-span-5 relative z-10 min-h-[11rem] sm:min-h-[18rem] lg:min-h-[25rem] overflow-hidden border-b-2 lg:border-b-0 lg:border-r-2 border-[#0f0f0e] bg-[#220858]">
              <img
                data-zc-img
                loading="lazy"
                decoding="async"
                src={Z_COMBINATOR.image}
                width={1024}
                height={512}
                alt={Z_COMBINATOR.imageAlt}
                className="absolute inset-0 size-full object-cover will-change-transform"
              />
            </div>

            <div
              className="relative z-10 lg:col-span-7 p-5 sm:p-9 lg:p-11 flex flex-col justify-center gap-6 sm:gap-7"
              data-theme="dark"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  loading="lazy"
                  src={Z_COMBINATOR.icon}
                  alt=""
                  width={64}
                  height={64}
                  className="size-13 sm:size-15 rounded-[14px] border-2 border-white/85 bg-[#5e0fea] object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-sans-display font-semibold text-[clamp(1.95rem,3.4vw,2.75rem)] leading-[1.06] tracking-[-0.03em] text-white">
                    <a
                      href={Z_COMBINATOR.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      translate="no"
                      className="group inline-flex items-center gap-1.5 sm:gap-2 underline underline-offset-4 decoration-white/75 hover:decoration-white rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>{Z_COMBINATOR.name}</span>
                      <ArrowUpRightIcon className="size-6 sm:size-7 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </h3>
                  <p className="font-serif-body text-[1rem] sm:text-[1.12rem] text-white/90 mt-0.5">
                    {Z_COMBINATOR.meta}
                  </p>
                </div>
              </div>

              <div data-zc-glass-float className="will-change-transform">
                <Glass
                  variant="clear"
                  style={
                    {
                      borderRadius: 20,
                      padding: "clamp(1.4rem, 2.5vw, 2.1rem)",
                      "--lg-glass-clear": "rgb(255 255 255 / 0.09)",
                      "--lg-blur": "0.5px",
                      "--lg-glass-bend": 2.2,
                      "--lg-glass-dispersion": 0.55,
                      "--lg-saturate": 1.85,
                      "--lg-rim-shine": 1,
                    } as React.CSSProperties
                  }
                >
                  <p
                    data-zc-lede
                    className="font-serif-body font-light text-center text-[clamp(1.45rem,2.4vw,2.08rem)] leading-[1.32] text-white"
                  >
                    {Z_COMBINATOR.lede}
                  </p>
                </Glass>
              </div>
            </div>
          </div>

          {/* Crisp lower editorial band: "we help students:" + compact 3-column spread */}
          <div className="p-4 sm:p-9 lg:p-10 bg-white text-[#0f0f0e] border-t-2 border-[#0f0f0e] flex flex-col gap-3.5 sm:gap-6">
            <p className="font-sans-display font-semibold text-[1.12rem] sm:text-[1.35rem] tracking-[-0.02em] text-[#0f0f0e]">
              {Z_COMBINATOR.tracksIntro}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y divide-[#0f0f0e]/10 md:divide-y-0 md:gap-6 lg:gap-8">
              {Z_COMBINATOR.tracks.map((track, idx) => (
                <div
                  key={track.num}
                  data-zc-track
                  className={`py-3 first:pt-0 last:pb-0 md:py-0 flex items-start gap-3 sm:gap-4 ${idx > 0 ? "md:pl-7 md:border-l md:border-[#0f0f0e]/12" : ""}`}
                >
                  <span
                    data-zc-num
                    aria-hidden="true"
                    className="font-serif-display font-light text-[1.85rem] sm:text-[2.5rem] leading-[0.88] tabular-nums-strict text-[#5e0fea] shrink-0"
                  >
                    {track.num}
                  </span>
                  <div className="flex flex-col gap-1 min-w-0">
                    <h4 className="font-sans-display font-semibold text-[1.06rem] sm:text-[1.24rem] leading-[1.24] tracking-[-0.018em] text-[#0f0f0e]">
                      {track.title}
                    </h4>
                    <p className="font-serif-body font-light text-[0.95rem] sm:text-[1.1rem] leading-[1.44] sm:leading-[1.48] text-[#444340]">
                      {track.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Secondary Leadership: open hairline ledger on mobile (zero cardocalypse), 2-col glass spread on desktop */}
        <div data-lead-secondary className="relative pt-1 sm:py-5">
          <div
            data-glisse-refraction="off"
            className="relative z-10 grid grid-cols-1 md:grid-cols-2 divide-y divide-[#0f0f0e]/14 md:divide-y-0 md:gap-6 lg:gap-8"
          >
            {OTHER_LEADERSHIP.map((item) => (
              <div key={item.id} data-lead-card className="py-4 first:pt-1 last:pb-0 md:py-0 will-change-transform">
                <Glass
                  id={item.id}
                  variant="clear"
                  style={
                    {
                      borderRadius: 24,
                      "--lg-glass-clear": "rgb(255 255 255 / 0.16)",
                      "--lg-blur": "1.25px",
                      "--lg-saturate": 1.85,
                      "--lg-rim-shine": 1,
                    } as React.CSSProperties
                  }
                  className="lead-flat-mobile h-full p-0 md:p-8 flex flex-col gap-2.5 md:gap-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 md:flex-col md:gap-1">
                    <h3 className="font-sans-display font-semibold text-[1.24rem] sm:text-[1.6rem] tracking-[-0.025em] leading-[1.16] text-[#0f0f0e]">
                      {item.title}
                    </h3>
                    <span className="font-serif-body text-[0.92rem] sm:text-[1.08rem] text-[#444340]">
                      {item.meta}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-1.5 sm:gap-3 font-serif-body font-light text-[0.98rem] sm:text-[1.16rem] leading-[1.44] sm:leading-[1.52] text-[#0f0f0e]">
                    {item.points.map((pt, idx) => (
                      <li key={idx} className="flex items-baseline gap-2.5">
                        <span className="size-1.5 rounded-full bg-[#0f0f0e]/60 shrink-0 translate-y-[-2px]" aria-hidden="true" />
                        <span>
                          <KineticCopy text={pt} numberClassName="font-sans-display font-semibold text-[#0f0f0e]" />
                        </span>
                      </li>
                    ))}
                  </ul>
                </Glass>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
