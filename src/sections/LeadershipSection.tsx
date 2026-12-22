import { useRef, useState } from "react";
import { Glass } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticCopy } from "@/components/KineticNumber";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { OTHER_LEADERSHIP, Z_COMBINATOR } from "@/data/portfolio";
import { animateKineticNumbers } from "@/lib/kinetic";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";

export function LeadershipSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const tracksPinRef = useRef<HTMLDivElement>(null);
  const [activeTrack, setActiveTrack] = useState(0);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          ok: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 961px)",
        },
        (context) => {
          const { ok, desktop } = context.conditions ?? {};
          if (!ok) return;

          const heading = root.querySelector<HTMLElement>("[data-lead-heading]");
          const rule = root.querySelector<HTMLElement>("[data-lead-rule]");
          const zcBand = root.querySelector<HTMLElement>("[data-zc-band]");
          const zcGridBg = root.querySelector<HTMLElement>("[data-zc-grid-bg]");
          const zcPhoto = root.querySelector<HTMLElement>("[data-zc-photo]");
          const ledgerRows = root.querySelectorAll<HTMLElement>("[data-lead-row]");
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

          if (zcBand) {
            if (zcGridBg) {
              gsap.fromTo(
                zcGridBg,
                { y: -40 },
                {
                  y: 40,
                  ease: "none",
                  force3D: "auto",
                  scrollTrigger: {
                    trigger: zcBand,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }

            if (zcPhoto && desktop) {
              gsap.fromTo(
                zcPhoto,
                { y: 36, rotateY: 12 },
                {
                  y: -28,
                  rotateY: -5,
                  ease: "none",
                  force3D: "auto",
                  scrollTrigger: {
                    trigger: zcBand,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }
          }

          // Scroll-driven automatic 3D focus progression across the 3 Z Combinator tracks (zero clicking needed)
          if (desktop && tracksPinRef.current) {
            let lastIdx = 0;
            ScrollTrigger.create({
              trigger: tracksPinRef.current,
              start: "top top",
              end: "bottom bottom",
              onUpdate: (self) => {
                const count = Z_COMBINATOR.tracks.length;
                const nextIdx = Math.min(count - 1, Math.floor(self.progress * count));
                if (nextIdx !== lastIdx) {
                  lastIdx = nextIdx;
                  setActiveTrack(nextIdx);
                }
              },
            });
          }

          if (ledgerRows.length) {
            gsap.from(ledgerRows, {
              y: 24,
              opacity: 0.72,
              duration: 0.62,
              stagger: 0.12,
              ease: "editorial",
              clearProps: "transform",
              scrollTrigger: { trigger: ledgerRows[0], start: "top 88%", once: true },
            });
          }

          animateKineticNumbers(root, { duration: 0.9, stagger: 0.08 });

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
      className="relative starlight-chapter py-12 sm:py-22"
    >
      <div className="site-container flex flex-col gap-4 mb-8 sm:mb-12">
        <h2 id="leadership-heading" data-lead-heading className="section-heading text-[#0f0f0e]">
          leadership
        </h2>
        <span data-lead-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
      </div>

      {/* Full-bleed Electric Violet 3D Architectural Blueprint Takeover */}
      <div
        id={Z_COMBINATOR.id}
        data-zc-band
        data-theme="dark"
        className="relative z-10 w-full bg-[#5e0fea] text-white overflow-hidden py-10 sm:py-16 lg:py-20"
      >
        <div
          data-zc-grid-bg
          aria-hidden="true"
          className="zc-grid-surface pointer-events-none absolute -inset-y-24 inset-x-0 z-0"
        />

        <div className="site-container stage-3d grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div data-zc-photo className="plane-3d lg:col-span-5">
            <Tilt3DCard options={{ maxTilt: 9, maxShift: 7, hoverScale: 1.03 }}>
              <div className="relative aspect-[16/10] lg:aspect-[4/3.4] rounded-[22px] overflow-hidden bg-[#220858] shadow-[0_32px_70px_rgba(12,4,36,0.52)]">
                <img
                  loading="lazy"
                  decoding="async"
                  src={Z_COMBINATOR.image}
                  width={1024}
                  height={512}
                  alt={Z_COMBINATOR.imageAlt}
                  className="absolute inset-0 size-full object-cover object-[86%_24%]"
                />
              </div>
            </Tilt3DCard>
          </div>

          <div className="plane-3d lg:col-span-7 flex flex-col gap-6 sm:gap-8">
            <div className="flex items-center gap-4 min-w-0">
              <img
                loading="lazy"
                src={Z_COMBINATOR.icon}
                alt=""
                width={68}
                height={68}
                className="size-14 sm:size-16 rounded-[16px] bg-[#5e0fea] object-cover shrink-0 shadow-[0_12px_30px_rgba(0,0,0,0.34)]"
              />
              <div className="min-w-0">
                <h3 className="font-sans-display font-semibold text-[clamp(1.95rem,4.4vw,3.4rem)] leading-[0.98] tracking-[-0.038em] text-white">
                  <a
                    href={Z_COMBINATOR.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    translate="no"
                    className="group inline-flex items-center gap-2 underline underline-offset-4 decoration-white/75 hover:decoration-white rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>{Z_COMBINATOR.name}</span>
                    <ArrowUpRightIcon className="size-7 sm:size-8 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </h3>
                <p className="font-serif-body type-body text-white/92 mt-1">
                  {Z_COMBINATOR.meta}
                </p>
              </div>
            </div>

            {/* Tier-1 Glisse Liquid Glass lens refracting the purple grid */}
            <Glass
              variant="clear"
              data-glisse-refraction="on"
              style={
                {
                  borderRadius: 24,
                  padding: "clamp(1.5rem, 2.8vw, 2.4rem)",
                  "--lg-glass-clear": "rgb(255 255 255 / 0.10)",
                  "--lg-blur": "0.45px",
                  "--lg-glass-bend": 2.7,
                  "--lg-glass-dispersion": 0.82,
                  "--lg-saturate": 1.95,
                  "--lg-rim-shine": 1,
                } as React.CSSProperties
              }
            >
              <p className="font-serif-display font-light text-[clamp(1.75rem,2.6vw,2.35rem)] leading-[1.28] text-white text-pretty">
                {Z_COMBINATOR.lede}
              </p>
            </Glass>
          </div>
        </div>
      </div>

      {/* Scroll-Driven 3D Auto-Focus Track Theater (focus glides 1 -> 2 -> 3 automatically on scroll!) */}
      <div ref={tracksPinRef} className="relative lg:h-[185vh]">
        <div className="lg:sticky lg:top-0 lg:h-[100dvh] flex items-center py-10 sm:py-14">
          <div className="site-container stage-3d flex flex-col gap-6 sm:gap-9">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <p className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
                {Z_COMBINATOR.tracksIntro}
              </p>
              <div className="hidden lg:flex items-center gap-2" aria-hidden="true">
                {Z_COMBINATOR.tracks.map((t, idx) => (
                  <span
                    key={t.num}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                      idx === activeTrack ? "w-9 bg-[#5e0fea]" : "w-3 bg-[#0f0f0e]/20"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="plane-3d grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7">
              {Z_COMBINATOR.tracks.map((track, idx) => {
                const isActive = idx === activeTrack;
                const offset = idx - activeTrack;
                const transformStyle = isActive
                  ? "translate3d(0, -8px, 40px) rotateY(0deg) scale(1.03)"
                  : `translate3d(0, 6px, -28px) rotateY(${offset > 0 ? -12 : 12}deg) scale(0.95)`;

                return (
                  <button
                    key={track.num}
                    type="button"
                    onMouseEnter={() => setActiveTrack(idx)}
                    onClick={() => setActiveTrack(idx)}
                    aria-pressed={isActive}
                    style={{
                      transform: transformStyle,
                      transition:
                        "transform 420ms var(--ease-out), border-color 240ms var(--ease-out), opacity 240ms var(--ease-out), box-shadow 300ms var(--ease-out)",
                    }}
                    className={`plane-3d text-left cursor-pointer py-6 px-5 sm:px-7 border-t outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                      isActive
                        ? "border-[#5e0fea] bg-[#f7f5ef] rounded-[22px] shadow-[0_28px_60px_rgba(94,15,234,0.14)] opacity-100"
                        : "border-[#0f0f0e]/20 bg-transparent opacity-90 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        aria-hidden="true"
                        className={`font-serif-display font-light text-[clamp(2.6rem,4.4vw,4rem)] leading-[0.84] tabular-nums-strict shrink-0 ${
                          isActive ? "text-[#5e0fea]" : "text-[#0f0f0e]/45"
                        }`}
                      >
                        {track.num}
                      </span>
                      <div className="flex flex-col gap-2 min-w-0">
                        <h4 className="font-sans-display font-semibold type-sub tracking-[-0.02em] text-[#0f0f0e]">
                          {track.title}
                        </h4>
                        <p className="font-serif-body type-body text-[#4a4843]">
                          {track.body}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Leadership: Open Full-Width Architectural Editorial Ledger */}
      <div className="site-container">
        <div className="flex flex-col divide-y divide-[#0f0f0e]/18 border-t border-b border-[#0f0f0e]/18">
          {OTHER_LEADERSHIP.map((item) => (
            <article
              key={item.id}
              id={item.id}
              data-lead-row
              className="group py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start transition-transform duration-200 hover:translate-x-1"
            >
              <div className="lg:col-span-5 flex flex-col gap-1">
                <h3 className="font-sans-display font-semibold text-[clamp(1.75rem,2.5vw,2.2rem)] leading-[1.1] tracking-[-0.03em] text-[#0f0f0e]">
                  {item.title}
                </h3>
                <span className="font-serif-body type-sm text-[#4a4843]">
                  {item.meta}
                </span>
              </div>

              <ul className="lg:col-span-7 flex flex-col gap-2.5 font-serif-body type-body text-[#0f0f0e]">
                {item.points.map((pt, idx) => (
                  <li key={idx} className="flex items-baseline gap-3">
                    <span
                      className="size-1.5 rounded-full bg-[#0f0f0e] shrink-0 translate-y-[-2px]"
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
          ))}
        </div>
      </div>
    </section>
  );
}
