import { useRef, useState } from "react";
import { Glass, SegmentedControl } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticCopy } from "@/components/KineticNumber";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { OTHER_LEADERSHIP, Z_COMBINATOR } from "@/data/portfolio";
import { animateKineticNumbers } from "@/lib/kinetic";
import { gsap, SplitText, useGSAP } from "@/lib/motion";

const TRACK_LABELS = [
  { value: "0", label: "ai tools" },
  { value: "1", label: "ventures" },
  { value: "2", label: "startups" },
];

export function LeadershipSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTrack, setActiveTrack] = useState("0");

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
          const zcBand = root.querySelector<HTMLElement>("[data-zc-band]");
          const zcGridBg = root.querySelector<HTMLElement>("[data-zc-grid-bg]");
          const zcPhoto = root.querySelector<HTMLElement>("[data-zc-photo]");
          const zcLens = root.querySelector<HTMLElement>("[data-zc-lens]");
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

          // Multi-plane 3D parallax across the full-bleed electric purple Z Combinator blueprint
          if (zcBand) {
            if (zcGridBg) {
              gsap.fromTo(
                zcGridBg,
                { y: -48, rotateX: desktop ? 10 : 0 },
                {
                  y: 48,
                  rotateX: desktop ? -6 : 0,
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

            if (zcPhoto) {
              gsap.fromTo(
                zcPhoto,
                { y: desktop ? 44 : 14, rotateY: desktop ? 14 : 0, rotateX: desktop ? 6 : 0 },
                {
                  y: desktop ? -36 : -10,
                  rotateY: desktop ? -6 : 0,
                  rotateX: desktop ? -4 : 0,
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

            if (zcLens && desktop) {
              gsap.fromTo(
                zcLens,
                { y: 36, rotateY: -6 },
                {
                  y: -26,
                  rotateY: 4,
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

          if (ledgerRows.length) {
            gsap.from(ledgerRows, {
              y: 28,
              rotateX: desktop ? 16 : 6,
              opacity: 0.25,
              duration: 0.68,
              stagger: 0.12,
              ease: "editorial",
              clearProps: "transform",
              scrollTrigger: { trigger: ledgerRows[0], start: "top 88%", once: true },
            });
          }

          animateKineticNumbers(root, { duration: 1.0, stagger: 0.08 });

          return () => splits.forEach((s) => s.revert());
        },
      );
    },
    { scope: sectionRef },
  );

  const activeIdx = Number(activeTrack) || 0;

  return (
    <section
      ref={sectionRef}
      id="leadership"
      data-chapter="leadership"
      data-theme="light"
      aria-labelledby="leadership-heading"
      className="relative starlight-chapter py-12 sm:py-22 overflow-x-clip"
    >
      <div className="site-container flex flex-col gap-4 mb-8 sm:mb-12">
        <h2 id="leadership-heading" data-lead-heading className="section-heading text-[#0f0f0e]">
          leadership
        </h2>
        <span data-lead-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
      </div>

      {/* Full-bleed Electric Violet 3D Architectural Blueprint Takeover (NOT a boxed card) */}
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

        <div className="site-container stage-3d flex flex-col gap-8 sm:gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Floating 3D-angled Presentation Stage Photo */}
            <div data-zc-photo className="plane-3d lg:col-span-5">
              <Tilt3DCard options={{ maxTilt: 10, maxShift: 8, hoverScale: 1.03 }}>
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

            {/* Monumental Z Combinator Masthead + Real Tier-1 Ultra-Bendy Glisse Liquid Glass Lens */}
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

              <div data-zc-lens className="plane-3d">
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

          {/* Open Kinetic Proof Ribbon across the full width (no card boxes) */}
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8 pt-6 sm:pt-8 border-t border-white/25">
            {Z_COMBINATOR.facts.map((fact) => (
              <div key={fact.strong} className="flex flex-col gap-0.5">
                <dt className="font-sans-display font-semibold text-[clamp(1.75rem,2.6vw,2.2rem)] leading-tight tracking-[-0.03em] text-white">
                  <KineticCopy text={fact.strong} />
                </dt>
                <dd className="font-serif-body type-body text-white/90">
                  {fact.rest}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Interactive 3D Fanned Track Stage on open Starlight space with Glisse SegmentedControl */}
      <div className="site-container stage-3d pt-10 sm:pt-14 flex flex-col gap-6 sm:gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
            {Z_COMBINATOR.tracksIntro}
          </p>
          <div data-glisse-refraction="off">
            <SegmentedControl
              aria-label="z combinator student tracks"
              items={TRACK_LABELS}
              value={activeTrack}
              onValueChange={setActiveTrack}
            />
          </div>
        </div>

        <div className="plane-3d grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7">
          {Z_COMBINATOR.tracks.map((track, idx) => {
            const isActive = idx === activeIdx;
            const offset = idx - activeIdx;
            const transformStyle = isActive
              ? "translate3d(0, -6px, 34px) rotateY(0deg) scale(1.02)"
              : `translate3d(0, 4px, -24px) rotateY(${offset > 0 ? -11 : 11}deg) scale(0.96)`;

            return (
              <button
                key={track.num}
                type="button"
                onClick={() => setActiveTrack(String(idx))}
                aria-pressed={isActive}
                style={{
                  transform: transformStyle,
                  transition: "transform 420ms var(--ease-out), border-color 240ms var(--ease-out), opacity 240ms var(--ease-out)",
                }}
                className={`plane-3d text-left cursor-pointer py-6 px-5 sm:px-6 border-t outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] ${
                  isActive
                    ? "border-[#5e0fea] bg-[#f7f5ef] rounded-[20px] shadow-[0_24px_50px_rgba(94,15,234,0.12)] opacity-100"
                    : "border-[#0f0f0e]/20 bg-transparent opacity-80 hover:opacity-100"
                }`}
              >
                <div className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className={`font-serif-display font-light text-[clamp(2.5rem,4.2vw,3.8rem)] leading-[0.84] tabular-nums-strict shrink-0 ${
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

        {/* Secondary Leadership: Open Full-Width Architectural Editorial Ledger (ZERO cards) */}
        <div className="pt-8 sm:pt-12 flex flex-col divide-y divide-[#0f0f0e]/18 border-t border-b border-[#0f0f0e]/18">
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
