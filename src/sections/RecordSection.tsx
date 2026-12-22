import { useRef, useState } from "react";
import { Glass } from "glisse";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { AP_EXAMS, HONOURS, PYTORCH_RECORD, SAT_RECORD } from "@/data/portfolio";
import { gsap, SplitText, useGSAP } from "@/lib/motion";

export function RecordSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const satNumRef = useRef<HTMLSpanElement>(null);
  const rwNumRef = useRef<HTMLSpanElement>(null);
  const mathNumRef = useRef<HTMLSpanElement>(null);
  const rwBarRef = useRef<HTMLSpanElement>(null);
  const mathBarRef = useRef<HTMLSpanElement>(null);
  const [flippedCoins, setFlippedCoins] = useState<Record<string, boolean>>({});

  const toggleCoin = (name: string) => {
    setFlippedCoins((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          ok: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (context) => {
          const { ok, desktop } = context.conditions ?? {};
          if (!ok) return;

          const heading = root.querySelector<HTMLElement>("[data-record-heading]");
          const rule = root.querySelector<HTMLElement>("[data-record-rule]");
          const satOrbit = root.querySelector<SVGSVGElement>("[data-sat-orbit]");
          const satGauge = root.querySelector<SVGLineElement>("[data-sat-gauge]");
          const splitBlocks = root.querySelectorAll<HTMLElement>("[data-record-split]");
          const apScores = root.querySelectorAll<HTMLElement>("[data-ap-score]");
          const honourRows = root.querySelectorAll<HTMLElement>("[data-honour-row]");
          let split: SplitText | null = null;

          if (heading) {
            split = SplitText.create(heading, { type: "words", mask: "words" });
            gsap.from(split.words, {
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

          // Scrubbed optical polar grid rotation behind the SAT 1590 Liquid Glass prism
          if (satOrbit) {
            gsap.fromTo(
              satOrbit,
              { rotation: -22 },
              {
                rotation: 22,
                ease: "none",
                force3D: "auto",
                scrollTrigger: {
                  trigger: "#sat-score",
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }

          // Synchronized SAT 1590 rolling counters (strictly in multiples of 10) + DrawSVG 99.4% gauge + GPU scaleX bars
          const counters = { total: 1200, rw: 600, math: 600 };
          let lastTotal = -1;
          let lastRw = -1;
          let lastMath = -1;
          const satTl = gsap.timeline({
            scrollTrigger: { trigger: "#sat-score", start: "top 86%", once: true },
          });

          satTl.to(
            counters,
            {
              total: SAT_RECORD.total,
              rw: SAT_RECORD.readingWriting,
              math: SAT_RECORD.math,
              duration: 0.78,
              ease: "editorial",
              onUpdate: () => {
                const t = Math.round(counters.total / 10) * 10;
                const r = Math.round(counters.rw / 10) * 10;
                const m = Math.round(counters.math / 10) * 10;
                if (t !== lastTotal && satNumRef.current) {
                  lastTotal = t;
                  satNumRef.current.textContent = String(t);
                }
                if (r !== lastRw && rwNumRef.current) {
                  lastRw = r;
                  rwNumRef.current.textContent = String(r);
                }
                if (m !== lastMath && mathNumRef.current) {
                  lastMath = m;
                  mathNumRef.current.textContent = String(m);
                }
              },
              onComplete: () => {
                if (satNumRef.current) satNumRef.current.textContent = String(SAT_RECORD.total);
                if (rwNumRef.current) rwNumRef.current.textContent = String(SAT_RECORD.readingWriting);
                if (mathNumRef.current) mathNumRef.current.textContent = String(SAT_RECORD.math);
              },
            },
            0,
          );

          if (satGauge) {
            const pct = ((SAT_RECORD.total / SAT_RECORD.maxTotal) * 100).toFixed(2);
            satTl.fromTo(
              satGauge,
              { drawSVG: "0% 0%" },
              { drawSVG: `0% ${pct}%`, duration: 1.25, ease: "inkDraw" },
              0,
            );
          }

          if (rwBarRef.current) {
            satTl.fromTo(
              rwBarRef.current,
              { scaleX: 0 },
              {
                scaleX: SAT_RECORD.readingWriting / SAT_RECORD.maxSection,
                duration: 1.15,
                ease: "editorial",
              },
              0,
            );
          }
          if (mathBarRef.current) {
            satTl.fromTo(
              mathBarRef.current,
              { scaleX: 0 },
              {
                scaleX: SAT_RECORD.math / SAT_RECORD.maxSection,
                duration: 1.15,
                ease: "editorial",
              },
              0.08,
            );
          }

          if (splitBlocks.length) {
            gsap.from(splitBlocks, {
              y: 30,
              rotateX: desktop ? 14 : 6,
              opacity: 0.25,
              duration: 0.7,
              stagger: 0.12,
              ease: "editorial",
              clearProps: "transform",
              scrollTrigger: { trigger: splitBlocks[0], start: "top 88%", once: true },
            });
          }

          if (apScores.length) {
            apScores.forEach((el, idx) => {
              const target = Number(el.dataset.apScore);
              if (!Number.isFinite(target)) return;
              const p = { v: 1 };
              gsap.to(p, {
                v: target,
                duration: 0.65,
                delay: idx * 0.08,
                ease: "power2.out",
                scrollTrigger: { trigger: el, start: "top 90%", once: true },
                onUpdate: () => {
                  el.textContent = Math.round(p.v).toString();
                },
                onComplete: () => {
                  el.textContent = target.toString();
                },
              });
            });
          }

          if (honourRows.length) {
            gsap.from(honourRows, {
              y: 24,
              rotateX: desktop ? 16 : 6,
              opacity: 0.25,
              duration: 0.62,
              stagger: 0.1,
              ease: "editorial",
              clearProps: "transform",
              scrollTrigger: { trigger: honourRows[0], start: "top 88%", once: true },
            });
          }

          return () => split?.revert();
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="record"
      data-chapter="record"
      data-theme="dark"
      aria-labelledby="record-heading"
      className="relative obsidian-chapter text-[#efece4] rounded-[26px] mx-2 sm:mx-4 pt-10 pb-14 sm:pt-16 sm:pb-22 overflow-x-clip"
    >
      <div className="site-container stage-3d flex flex-col gap-12 sm:gap-18">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="record-heading" data-record-heading className="section-heading text-[#efece4]">
            record
          </h2>
          <span data-record-rule className="section-rule bg-white/18" aria-hidden="true" />
        </div>

        {/* 1. Monumental SAT 1590 Optical Chamber (Open stage + Real Tier-1 Glisse Liquid Glass Prism) */}
        <article
          id="sat-score"
          className="relative overflow-hidden py-4 sm:py-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12"
        >
          {/* High-contrast precision optical polar grid behind the score so Liquid Glass visibly bends it */}
          <svg
            data-sat-orbit
            aria-hidden="true"
            viewBox="0 0 600 600"
            className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-[34rem] h-[34rem] opacity-40"
          >
            <g fill="none" stroke="rgba(239,236,228,0.28)" strokeWidth="1.2">
              <circle cx="300" cy="300" r="80" />
              <circle cx="300" cy="300" r="145" strokeDasharray="6 6" />
              <circle cx="300" cy="300" r="210" />
              <circle cx="300" cy="300" r="275" strokeDasharray="3 9" />
              <line x1="20" y1="300" x2="580" y2="300" />
              <line x1="300" y1="20" x2="300" y2="580" />
              <line x1="100" y1="100" x2="500" y2="500" />
              <line x1="500" y1="100" x2="100" y2="500" />
            </g>
          </svg>

          <div className="relative z-10 lg:col-span-6 flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center rounded-[12px] bg-white px-3.5 py-2 shrink-0">
                <img
                  loading="lazy"
                  src={SAT_RECORD.logo}
                  alt={SAT_RECORD.logoAlt}
                  width={120}
                  height={48}
                  className="h-7 sm:h-9 w-auto object-contain"
                />
              </div>
              <div className="flex flex-col">
                <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white">
                  sat score
                </h3>
                <span className="font-serif-body type-sm text-[#d4d0c7]">
                  {SAT_RECORD.percentile}
                </span>
              </div>
            </div>

            {/* Real Tier-1 Glisse Liquid Glass Optical Prism refracting the polar grid */}
            <Tilt3DCard options={{ maxTilt: 8, maxShift: 6, hoverScale: 1.02 }}>
              <Glass
                variant="clear"
                data-glisse-refraction="on"
                style={
                  {
                    borderRadius: 28,
                    padding: "clamp(1.4rem, 3vw, 2.2rem)",
                    "--lg-glass-clear": "rgb(255 255 255 / 0.08)",
                    "--lg-blur": "0.45px",
                    "--lg-glass-bend": 2.75,
                    "--lg-glass-dispersion": 0.85,
                    "--lg-saturate": 1.95,
                    "--lg-rim-shine": 1,
                  } as React.CSSProperties
                }
                className="flex flex-col gap-3"
              >
                <div className="flex items-baseline gap-3">
                  <span
                    ref={satNumRef}
                    style={{ contain: "layout style" }}
                    className="font-sans-display font-semibold tabular-nums-strict text-[clamp(3.6rem,11vw,7.4rem)] leading-[0.84] tracking-[-0.055em] text-white"
                  >
                    {SAT_RECORD.total}
                  </span>
                  <span className="font-serif-display font-light tabular-nums-strict text-[clamp(1.75rem,3vw,2.5rem)] text-[#d4d0c7]">
                    / {SAT_RECORD.maxTotal}
                  </span>
                </div>

                <svg
                  aria-hidden="true"
                  viewBox="0 0 280 6"
                  preserveAspectRatio="none"
                  className="w-full h-[4px] overflow-visible"
                >
                  <line
                    x1="0"
                    y1="3"
                    x2="280"
                    y2="3"
                    stroke="rgba(239,236,228,0.18)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <line
                    data-sat-gauge
                    x1="0"
                    y1="3"
                    x2="280"
                    y2="3"
                    stroke="#efece4"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </Glass>
            </Tilt3DCard>
          </div>

          {/* Open Sub-score Gauges (no enclosing box) */}
          <div className="relative z-10 lg:col-span-6 flex flex-col gap-8 lg:pl-10 lg:border-l lg:border-white/14">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-sans-display font-medium type-sub text-[#efece4]">
                  reading &amp; writing
                </span>
                <div className="flex items-baseline gap-1.5 tabular-nums-strict shrink-0">
                  <span
                    ref={rwNumRef}
                    style={{ contain: "layout style" }}
                    className="font-sans-display font-semibold text-[clamp(1.9rem,3.4vw,2.8rem)] leading-none text-white"
                  >
                    {SAT_RECORD.readingWriting}
                  </span>
                  <span className="font-serif-body type-sm text-[#d4d0c7]">/ 800</span>
                </div>
              </div>
              <div
                role="progressbar"
                aria-label="sat reading and writing score 800 out of 800"
                aria-valuemin={0}
                aria-valuemax={SAT_RECORD.maxSection}
                aria-valuenow={SAT_RECORD.readingWriting}
                className="h-[6px] w-full rounded-full bg-white/14 overflow-hidden"
              >
                <span
                  ref={rwBarRef}
                  className="block size-full rounded-full bg-[#efece4] origin-left"
                  style={{ transform: `scaleX(${SAT_RECORD.readingWriting / SAT_RECORD.maxSection})` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-sans-display font-medium type-sub text-[#efece4]">
                  math
                </span>
                <div className="flex items-baseline gap-1.5 tabular-nums-strict shrink-0">
                  <span
                    ref={mathNumRef}
                    style={{ contain: "layout style" }}
                    className="font-sans-display font-semibold text-[clamp(1.9rem,3.4vw,2.8rem)] leading-none text-white"
                  >
                    {SAT_RECORD.math}
                  </span>
                  <span className="font-serif-body type-sm text-[#d4d0c7]">/ 800</span>
                </div>
              </div>
              <div
                role="progressbar"
                aria-label="sat math score 790 out of 800"
                aria-valuemin={0}
                aria-valuemax={SAT_RECORD.maxSection}
                aria-valuenow={SAT_RECORD.math}
                className="h-[6px] w-full rounded-full bg-white/14 overflow-hidden"
              >
                <span
                  ref={mathBarRef}
                  className="block size-full rounded-full bg-[#efece4] origin-left"
                  style={{ transform: `scaleX(${SAT_RECORD.math / SAT_RECORD.maxSection})` }}
                />
              </div>
            </div>
          </div>
        </article>

        {/* 2. Open Asymmetric Split: PyTorch & Full IB Diploma (ZERO card boxes) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 border-t border-b border-white/16 py-9 sm:py-12">
          <article
            id="pytorch"
            data-record-split
            className="plane-3d lg:col-span-7 lg:pr-12 flex flex-col sm:flex-row items-start gap-5 sm:gap-6"
          >
            <Tilt3DCard options={{ maxTilt: 16, maxShift: 8, hoverScale: 1.08 }} className="shrink-0">
              <div className="size-16 sm:size-20 rounded-[18px] bg-white p-3 flex items-center justify-center shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
                <img
                  loading="lazy"
                  src={PYTORCH_RECORD.logo}
                  alt={PYTORCH_RECORD.logoAlt}
                  width={64}
                  height={64}
                  className="size-full object-contain"
                />
              </div>
            </Tilt3DCard>
            <div className="flex flex-col gap-2 min-w-0">
              <h3 className="font-sans-display font-semibold text-[clamp(1.75rem,2.4vw,2.15rem)] leading-[1.1] tracking-[-0.03em] text-white">
                {PYTORCH_RECORD.title}
              </h3>
              <span className="font-serif-body type-sm text-[#d4d0c7]">
                {PYTORCH_RECORD.sub}
              </span>
              <p className="font-serif-body type-body text-[#efece4] text-pretty pt-1 max-w-[48ch]">
                {PYTORCH_RECORD.desc}
              </p>
            </div>
          </article>

          <article
            id="ib"
            data-record-split
            className="plane-3d lg:col-span-5 pt-8 lg:pt-0 border-t lg:border-t-0 lg:border-l border-white/16 lg:pl-12 flex flex-col sm:flex-row items-start gap-5 sm:gap-6"
          >
            <Tilt3DCard options={{ maxTilt: 16, maxShift: 8, hoverScale: 1.08 }} className="shrink-0">
              <div className="size-16 sm:size-20 rounded-[18px] bg-white p-3 flex items-center justify-center shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
                <img
                  loading="lazy"
                  src="/images/logosicons/ib.png"
                  alt=""
                  width={64}
                  height={64}
                  className="size-full object-contain"
                />
              </div>
            </Tilt3DCard>
            <div className="flex flex-col gap-2 min-w-0">
              <h3 className="font-sans-display font-semibold text-[clamp(1.75rem,2.4vw,2.15rem)] leading-[1.1] tracking-[-0.03em] text-white">
                full ib diploma
              </h3>
              <span className="font-serif-body type-sm text-[#d4d0c7]">
                ais-r, class of &apos;28
              </span>
              <p className="font-serif-body type-body text-[#efece4] text-pretty pt-1">
                enrolled in the full international baccalaureate diploma programme at the american international school riyadh.
              </p>
            </div>
          </article>
        </div>

        {/* 3. Interactive 3D Flippable AP Exam Medallions (Click or tap any coin to flip in 3D!) */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <img
                loading="lazy"
                src="/images/logosicons/ap.png"
                alt=""
                width={44}
                height={44}
                className="size-10 rounded-[10px] bg-white p-1.5 object-contain shrink-0"
              />
              <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white">
                four ap exams
              </h3>
            </div>
            <span className="font-serif-body type-sm text-[#d4d0c7]">
              self-studied, tap any disc to flip
            </span>
          </div>

          <div className="stage-3d grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
            {AP_EXAMS.map((exam) => {
              const flipped = Boolean(flippedCoins[exam.name]);
              const shortName = exam.name.replace(/^ap /, "");
              return (
                <button
                  key={exam.name}
                  type="button"
                  onClick={() => toggleCoin(exam.name)}
                  aria-pressed={flipped}
                  aria-label={`${exam.name}, score ${exam.score} out of 5`}
                  className="group cursor-pointer bg-transparent border-0 p-0 text-center outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full aspect-square max-w-[14.5rem] w-full mx-auto"
                >
                  <div
                    className="ap-coin-inner relative size-full"
                    style={{
                      transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* Front Face: Sculpted Obsidian Coin */}
                    <div className="ap-coin-face absolute inset-0 rounded-full bg-[#131318] border border-white/20 shadow-[inset_0_2px_0_rgba(255,255,255,0.14),0_20px_44px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center p-5 gap-1.5 group-hover:border-white/45 transition-colors duration-200">
                      <span
                        data-ap-score={exam.score}
                        style={{ contain: "layout style" }}
                        className="font-sans-display font-semibold tabular-nums-strict text-[clamp(2.8rem,5.2vw,4.2rem)] leading-none tracking-[-0.04em] text-white"
                      >
                        {exam.score}
                      </span>
                      <span className="font-serif-body type-sm text-[#efece4] leading-snug max-w-[16ch] text-balance">
                        {shortName === "computer science a" ? (
                          <>
                            computer <span className="whitespace-nowrap">science a</span>
                          </>
                        ) : (
                          shortName
                        )}
                      </span>
                    </div>

                    {/* Back Face: Flipped Starlight Coin */}
                    <div className="ap-coin-face ap-coin-back absolute inset-0 rounded-full bg-[#efece4] text-[#0a0a0c] border border-white shadow-[0_20px_44px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center p-5 gap-1">
                      <span className="font-sans-display font-semibold type-sub text-[#0a0a0c]">
                        {exam.score} / 5
                      </span>
                      <span className="font-serif-body type-sm text-[#4a4843]">
                        self-studied
                      </span>
                      <span className="font-sans-display font-medium type-sm text-[#0a0a0c]">
                        {shortName}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. School Honours — Open Full-Width Architectural Typographic Rows (ZERO card box) */}
        <div className="flex flex-col divide-y divide-white/16 border-t border-b border-white/16">
          {HONOURS.map((h) => (
            <article
              key={h.id}
              id={h.id}
              data-honour-row
              className="group py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-2.5 lg:gap-8 items-baseline transition-transform duration-200 hover:translate-x-1"
            >
              <div className="lg:col-span-5 flex flex-col gap-0.5">
                <h3 className="font-sans-display font-semibold text-[clamp(1.75rem,2.3vw,2.05rem)] leading-[1.12] tracking-[-0.03em] text-white">
                  {h.title}
                </h3>
                <span className="font-sans-display type-sm text-[#d4d0c7] tabular-nums-strict">
                  {h.note}
                </span>
              </div>
              <p className="lg:col-span-7 font-serif-body type-body text-[#efece4] max-w-[54ch]">
                {h.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
