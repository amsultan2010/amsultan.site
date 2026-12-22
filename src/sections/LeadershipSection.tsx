import { useRef } from "react";
import { Glass } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticCopy } from "@/components/KineticNumber";
import { Tilt3DCard } from "@/components/Tilt3DCard";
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

          // 3D Camera-Tunnel unfold for the Z Combinator flagship slab
          if (zcCard) {
            gsap.fromTo(
              zcCard,
              { rotateX: desktop ? 11 : 4, scale: desktop ? 0.95 : 0.98, y: desktop ? 36 : 16 },
              {
                rotateX: 0,
                scale: 1,
                y: 0,
                ease: "none",
                force3D: "auto",
                scrollTrigger: {
                  trigger: zcCard,
                  start: "top 96%",
                  end: "top 34%",
                  scrub: true,
                },
              },
            );

            if (zcGridBg) {
              gsap.fromTo(
                zcGridBg,
                { y: -38 },
                {
                  y: 38,
                  ease: "none",
                  force3D: "auto",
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
                { scale: 1.2, yPercent: -9 },
                {
                  scale: 1.04,
                  yPercent: 9,
                  ease: "none",
                  force3D: "auto",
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
                { y: 28 },
                {
                  y: -22,
                  ease: "none",
                  force3D: "auto",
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
              rotateY: -50,
              opacity: 0,
              scale: 0.9,
              duration: 0.64,
              stagger: 0.09,
              ease: "editorial",
              scrollTrigger: { trigger: zcNums[0], start: "top 88%", once: true },
            });
          }

          if (zcTracks.length) {
            gsap.from(zcTracks, {
              y: 24,
              rotateX: 20,
              opacity: 0.25,
              duration: 0.64,
              stagger: 0.09,
              ease: "editorial",
              scrollTrigger: { trigger: zcTracks[0], start: "top 88%", once: true },
            });
          }

          // Opposing 3D depth planes on secondary leadership cards
          if (desktop && secondaryWrap && secondaryCards.length === 2) {
            gsap.fromTo(
              secondaryCards[0],
              { y: 24, rotateY: 4 },
              {
                y: -18,
                rotateY: -2,
                ease: "none",
                force3D: "auto",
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
              { y: 56, rotateY: -5 },
              {
                y: -30,
                rotateY: 3,
                ease: "none",
                force3D: "auto",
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
      data-glisse-refraction="off"
      aria-labelledby="leadership-heading"
      className="relative starlight-chapter py-10 sm:py-22 overflow-x-clip"
    >
      <div className="site-container stage-3d flex flex-col gap-7 sm:gap-11">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="leadership-heading" data-lead-heading className="section-heading text-[#0f0f0e]">
            leadership
          </h2>
          <span data-lead-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        {/* Flagship Z Combinator 3D Architectural Spread */}
        <div data-zc-card className="plane-3d">
          <Tilt3DCard options={{ maxTilt: 3.5, maxShift: 4, hoverScale: 1.006, pressScale: 0.996 }}>
            <article
              id={Z_COMBINATOR.id}
              className="rounded-[26px] overflow-hidden border border-[#0f0f0e] bg-[#f7f5ef] shadow-[0.45rem_0.45rem_0_#0f0f0e]"
            >
              {/* Purple architectural blueprint + edge-to-edge presentation photo */}
              <div className="relative overflow-hidden bg-[#5e0fea] grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div
                  data-zc-grid-bg
                  aria-hidden="true"
                  className="zc-grid-surface pointer-events-none absolute -inset-y-14 inset-x-0 z-0"
                />

                <div className="lg:col-span-5 relative z-10 min-h-[12rem] sm:min-h-[19rem] lg:min-h-[25rem] overflow-hidden border-b lg:border-b-0 lg:border-r border-[#0f0f0e] bg-[#220858]">
                  <img
                    data-zc-img
                    loading="lazy"
                    decoding="async"
                    src={Z_COMBINATOR.image}
                    width={1024}
                    height={512}
                    alt={Z_COMBINATOR.imageAlt}
                    className="absolute inset-0 size-full object-cover"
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
                      className="size-13 sm:size-15 rounded-[14px] bg-[#5e0fea] object-cover shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.3)]"
                    />
                    <div className="min-w-0">
                      <h3 className="font-sans-display font-semibold text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.06] tracking-[-0.03em] text-white">
                        <a
                          href={Z_COMBINATOR.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          translate="no"
                          className="group inline-flex items-center gap-2 underline underline-offset-4 decoration-white/75 hover:decoration-white rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <span>{Z_COMBINATOR.name}</span>
                          <ArrowUpRightIcon className="size-6 sm:size-7 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                      </h3>
                      <p className="font-serif-body type-body text-white/92 mt-0.5">
                        {Z_COMBINATOR.meta}
                      </p>
                    </div>
                  </div>

                  {/* Tier-1 Glisse Liquid Glass focal lens over the high-contrast architectural grid */}
                  <div data-zc-glass-float>
                    <Glass
                      variant="clear"
                      data-glisse-refraction="on"
                      style={
                        {
                          borderRadius: 20,
                          padding: "clamp(1.35rem, 2.5vw, 2rem)",
                          "--lg-glass-clear": "rgb(255 255 255 / 0.10)",
                          "--lg-blur": "0.6px",
                          "--lg-glass-bend": 2.2,
                          "--lg-glass-dispersion": 0.55,
                          "--lg-saturate": 1.85,
                          "--lg-rim-shine": 1,
                        } as React.CSSProperties
                      }
                    >
                      <p
                        data-zc-lede
                        className="font-serif-display font-light text-center text-[clamp(1.75rem,2.3vw,2.1rem)] leading-[1.3] text-white"
                      >
                        {Z_COMBINATOR.lede}
                      </p>
                    </Glass>
                  </div>
                </div>
              </div>

              {/* Crisp lower editorial band: 3 tracks with hairline dividers */}
              <div className="p-5 sm:p-9 lg:p-10 bg-[#f7f5ef] text-[#0f0f0e] border-t border-[#0f0f0e]/20 flex flex-col gap-4 sm:gap-6">
                <p className="font-sans-display font-semibold type-sub tracking-[-0.02em] text-[#0f0f0e]">
                  {Z_COMBINATOR.tracksIntro}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 divide-y divide-[#0f0f0e]/12 md:divide-y-0 md:gap-6 lg:gap-8">
                  {Z_COMBINATOR.tracks.map((track, idx) => (
                    <div
                      key={track.num}
                      data-zc-track
                      className={`py-3.5 first:pt-0 last:pb-0 md:py-0 flex items-start gap-3.5 sm:gap-4 ${
                        idx > 0 ? "md:pl-7 md:border-l md:border-[#0f0f0e]/14" : ""
                      }`}
                    >
                      <span
                        data-zc-num
                        aria-hidden="true"
                        className="font-serif-display font-light text-[2rem] sm:text-[2.6rem] leading-[0.86] tabular-nums-strict text-[#5e0fea] shrink-0"
                      >
                        {track.num}
                      </span>
                      <div className="flex flex-col gap-1 min-w-0">
                        <h4 className="font-sans-display font-semibold type-sub tracking-[-0.02em] text-[#0f0f0e]">
                          {track.title}
                        </h4>
                        <p className="font-serif-body type-body text-[#4a4843]">
                          {track.body}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </Tilt3DCard>
        </div>

        {/* Secondary Leadership: solid elevated Starlight cards with opposing 3D depth planes */}
        <div data-lead-secondary className="plane-3d relative pt-2 sm:py-4">
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-8">
            {OTHER_LEADERSHIP.map((item) => (
              <div key={item.id} data-lead-card className="plane-3d flex">
                <Tilt3DCard className="w-full flex" options={{ maxTilt: 6, maxShift: 5 }}>
                  <article
                    id={item.id}
                    className="surface-light w-full rounded-[24px] p-6 sm:p-8 flex flex-col gap-3.5"
                  >
                    <div className="flex flex-col gap-1">
                      <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
                        {item.title}
                      </h3>
                      <span className="font-serif-body type-sm text-[#4a4843]">
                        {item.meta}
                      </span>
                    </div>

                    <ul className="flex flex-col gap-2.5 font-serif-body type-body text-[#0f0f0e]">
                      {item.points.map((pt, idx) => (
                        <li key={idx} className="flex items-baseline gap-2.5">
                          <span
                            className="size-1.5 rounded-full bg-[#0f0f0e]/65 shrink-0 translate-y-[-2px]"
                            aria-hidden="true"
                          />
                          <span>
                            <KineticCopy
                              text={pt}
                              numberClassName="font-sans-display font-semibold text-[#0f0f0e]"
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </Tilt3DCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
