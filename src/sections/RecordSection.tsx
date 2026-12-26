import { useRef } from "react";
import { Glass } from "glisse";
import { BgField } from "@/components/BgField";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { AP_EXAMS, HONOURS, PYTORCH_RECORD, SAT_RECORD } from "@/data/portfolio";
import { gsap, observeInView, onEnterOnce, SplitText, subscribeScroll, useGSAP } from "@/lib/motion";

export function RecordSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const satNumRef = useRef<HTMLSpanElement>(null);
  const rwNumRef = useRef<HTMLSpanElement>(null);
  const mathNumRef = useRef<HTMLSpanElement>(null);
  const rwBarRef = useRef<HTMLSpanElement>(null);
  const mathBarRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cleanups: (() => void)[] = [];
        const heading = root.querySelector<HTMLElement>("[data-record-heading]");
        const rule = root.querySelector<HTMLElement>("[data-record-rule]");
        const satCard = root.querySelector<HTMLElement>("#sat-score");
        const satOrbit = root.querySelector<SVGSVGElement>("[data-sat-orbit]");
        const satGauge = root.querySelector<SVGLineElement>("[data-sat-gauge]");
        const apSegs = root.querySelectorAll<HTMLElement>("[data-ap-seg='lit']");
        const honourRows = root.querySelectorAll<HTMLElement>("[data-honour-row]");
        let split: SplitText | null = null;

        if (heading) {
          split = SplitText.create(heading, { type: "words", mask: "words" });
          gsap.set(split.words, { yPercent: 112, rotateX: -65, opacity: 0 });
          cleanups.push(
            onEnterOnce(heading, () => {
              if (!split) return;
              gsap.to(split.words, {
                yPercent: 0,
                rotateX: 0,
                opacity: 1,
                duration: 0.68,
                stagger: 0.05,
                ease: "editorial",
                onComplete: () => {
                  split?.revert();
                  split = null;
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

        if (satOrbit && satCard) {
          let inView = false;
          let cardTop = 0;
          let cardH = 340;
          let vh = window.innerHeight || 900;
          let lastDeg = Number.NaN;

          const measure = () => {
            vh = window.innerHeight || 900;
            const r = satCard.getBoundingClientRect();
            cardTop = r.top + window.scrollY;
            cardH = Math.max(1, r.height);
          };

          const paintOrbit = (y: number) => {
            if (!inView) return;
            const p = Math.max(0, Math.min(1, (y + vh - cardTop) / Math.max(1, cardH + vh)));
            const deg = -18 + 36 * p;
            if (Math.abs(deg - lastDeg) < 0.15) return;
            lastDeg = deg;
            satOrbit.style.transform = `translate3d(0, -50%, 0) rotate(${deg.toFixed(2)}deg)`;
          };

          cleanups.push(
            observeInView(
              satCard,
              (vis) => {
                inView = vis;
                satOrbit.style.willChange = vis ? "transform" : "auto";
                if (vis) {
                  measure();
                  paintOrbit(window.scrollY || 0);
                }
              },
              "80px 0px",
            ),
          );
          cleanups.push(subscribeScroll((y) => paintOrbit(y)));
        }

        if (satCard) {
          if (satGauge) gsap.set(satGauge, { drawSVG: "0% 0%" });
          if (rwBarRef.current) gsap.set(rwBarRef.current, { scaleX: 0 });
          if (mathBarRef.current) gsap.set(mathBarRef.current, { scaleX: 0 });

          cleanups.push(
            onEnterOnce(satCard, () => {
              const counters = { total: 1200, rw: 600, math: 600 };
              let lastTotal = -1;
              let lastRw = -1;
              let lastMath = -1;
              const satTl = gsap.timeline();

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
                satTl.to(satGauge, { drawSVG: `0% ${pct}%`, duration: 0.95, ease: "inkDraw" }, 0);
              }
              if (rwBarRef.current) {
                satTl.to(
                  rwBarRef.current,
                  { scaleX: SAT_RECORD.readingWriting / SAT_RECORD.maxSection, duration: 0.9, ease: "editorial" },
                  0,
                );
              }
              if (mathBarRef.current) {
                satTl.to(
                  mathBarRef.current,
                  { scaleX: SAT_RECORD.math / SAT_RECORD.maxSection, duration: 0.9, ease: "editorial" },
                  0.08,
                );
              }
            }),
          );
        }

        if (apSegs.length) {
          cleanups.push(
            onEnterOnce(apSegs[0], () => {
              gsap.fromTo(
                apSegs,
                { scaleY: 0.2, opacity: 0.25 },
                {
                  scaleY: 1,
                  opacity: 1,
                  duration: 0.42,
                  stagger: 0.025,
                  ease: "editorial",
                  force3D: true,
                  clearProps: "transform,opacity",
                },
              );
            }),
          );
        }

        if (honourRows.length) {
          cleanups.push(
            onEnterOnce(honourRows[0], () => {
              gsap.from(honourRows, {
                y: 18,
                opacity: 0.72,
                duration: 0.54,
                stagger: 0.08,
                ease: "editorial",
                clearProps: "transform,opacity",
              });
            }),
          );
        }

        return () => {
          cleanups.forEach((fn) => fn());
          split?.revert();
        };
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="record"
      data-chapter="record"
      data-theme="dark"
      data-glisse-refraction="off"
      aria-labelledby="record-heading"
      className="relative obsidian-chapter text-[#efece4] rounded-[26px] mx-2 sm:mx-4 pt-8 pb-10 sm:pt-12 sm:pb-14 overflow-x-clip"
    >
      <BgField theme="dark" local />

      <div className="site-container flex flex-col gap-7 sm:gap-10">
        <div className="flex flex-col gap-2.5 sm:gap-3.5">
          <h2 id="record-heading" data-record-heading className="section-heading text-[#efece4]">
            record
          </h2>
          <span data-record-rule className="section-rule bg-white/18" aria-hidden="true" />
        </div>

        {/* 1. Compact Monumental SAT 1590 Optical Chamber */}
        <article
          id="sat-score"
          className="relative overflow-hidden py-2 sm:py-4 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10"
        >
          <svg
            data-sat-orbit
            aria-hidden="true"
            viewBox="0 0 600 600"
            style={{ contain: "strict", transform: "translate3d(0, -50%, 0)" }}
            className="pointer-events-none absolute -left-24 top-1/2 w-[30rem] h-[30rem] opacity-36"
          >
            <g fill="none" stroke="rgba(239,236,228,0.28)" strokeWidth="1.2">
              <circle cx="300" cy="300" r="80" />
              <circle cx="300" cy="300" r="145" strokeDasharray="6 6" />
              <circle cx="300" cy="300" r="210" />
              <circle cx="300" cy="300" r="275" strokeDasharray="3 9" />
              <line x1="20" y1="300" x2="580" y2="300" />
              <line x1="300" y1="20" x2="300" y2="580" />
            </g>
          </svg>

          <div className="relative z-10 lg:col-span-6 flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <div className="inline-flex items-center rounded-[12px] bg-white px-3 py-1.5 shrink-0">
                <img
                  loading="lazy"
                  decoding="async"
                  src={SAT_RECORD.logo}
                  alt={SAT_RECORD.logoAlt}
                  width={120}
                  height={48}
                  className="h-7 sm:h-8 w-auto object-contain"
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

            <Glass
              variant="clear"
              data-glisse-refraction="off"
              style={
                {
                  borderRadius: 24,
                  padding: "clamp(1.1rem, 2.2vw, 1.75rem)",
                  "--lg-glass-clear": "rgb(255 255 255 / 0.08)",
                  "--lg-blur": "1px",
                  "--lg-saturate": 1.9,
                  "--lg-rim-shine": 1,
                } as React.CSSProperties
              }
              className="flex flex-col gap-2.5"
            >
              <div className="flex items-baseline gap-3">
                <span
                  ref={satNumRef}
                  style={{ contain: "layout style" }}
                  className="font-sans-display font-semibold tabular-nums-strict text-[clamp(3.2rem,9.5vw,6.2rem)] leading-[0.86] tracking-[-0.055em] text-white"
                >
                  {SAT_RECORD.total}
                </span>
                <span className="font-serif-display font-light tabular-nums-strict text-[clamp(1.75rem,2.6vw,2.2rem)] text-[#d4d0c7]">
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
          </div>

          <div className="relative z-10 lg:col-span-6 flex flex-col gap-6 lg:pl-10 lg:border-l lg:border-white/14">
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-sans-display font-medium type-sub text-[#efece4]">
                  reading &amp; writing
                </span>
                <div className="flex items-baseline gap-1.5 tabular-nums-strict shrink-0">
                  <span
                    ref={rwNumRef}
                    style={{ contain: "layout style" }}
                    className="font-sans-display font-semibold text-[clamp(1.8rem,3vw,2.5rem)] leading-none text-white"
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

            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-sans-display font-medium type-sub text-[#efece4]">
                  math
                </span>
                <div className="flex items-baseline gap-1.5 tabular-nums-strict shrink-0">
                  <span
                    ref={mathNumRef}
                    style={{ contain: "layout style" }}
                    className="font-sans-display font-semibold text-[clamp(1.8rem,3vw,2.5rem)] leading-none text-white"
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

        {/* 2. Tighter Asymmetric Split: PyTorch & Full IB Diploma */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0 border-t border-b border-white/16 py-6 sm:py-8">
          <article
            id="pytorch"
            className="lg:col-span-7 lg:pr-10 flex flex-col sm:flex-row items-start gap-4 sm:gap-5"
          >
            <Tilt3DCard options={{ maxTilt: 14, maxShift: 6, hoverScale: 1.07 }} className="shrink-0">
              <div className="size-14 sm:size-16 rounded-[15px] bg-white p-2.5 flex items-center justify-center shadow-[0_14px_30px_rgba(0,0,0,0.45)]">
                <img
                  loading="lazy"
                  decoding="async"
                  src={PYTORCH_RECORD.logo}
                  alt={PYTORCH_RECORD.logoAlt}
                  width={56}
                  height={56}
                  className="size-full object-contain"
                />
              </div>
            </Tilt3DCard>
            <div className="flex flex-col gap-1 min-w-0">
              <h3 className="font-sans-display font-semibold text-[clamp(1.75rem,2.2vw,2rem)] leading-[1.1] tracking-[-0.03em] text-white">
                {PYTORCH_RECORD.title}
              </h3>
              <span className="font-serif-body type-sm text-[#d4d0c7]">
                {PYTORCH_RECORD.sub}
              </span>
              <p className="font-serif-body type-body text-[#efece4] text-pretty pt-0.5 max-w-[50ch]">
                {PYTORCH_RECORD.desc}
              </p>
            </div>
          </article>

          <article
            id="ib"
            className="lg:col-span-5 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-white/16 lg:pl-10 flex flex-col sm:flex-row items-start gap-4 sm:gap-5"
          >
            <Tilt3DCard options={{ maxTilt: 14, maxShift: 6, hoverScale: 1.07 }} className="shrink-0">
              <div className="size-14 sm:size-16 rounded-[15px] bg-white p-2.5 flex items-center justify-center shadow-[0_14px_30px_rgba(0,0,0,0.45)]">
                <img
                  loading="lazy"
                  decoding="async"
                  src="/images/logosicons/ib.png"
                  alt=""
                  width={56}
                  height={56}
                  className="size-full object-contain"
                />
              </div>
            </Tilt3DCard>
            <div className="flex flex-col gap-1 min-w-0">
              <h3 className="font-sans-display font-semibold text-[clamp(1.75rem,2.2vw,2rem)] leading-[1.1] tracking-[-0.03em] text-white">
                full ib diploma
              </h3>
              <span className="font-serif-body type-sm text-[#d4d0c7]">
                ais-r, class of &apos;28
              </span>
              <p className="font-serif-body type-body text-[#efece4] text-pretty pt-0.5">
                enrolled in the full international baccalaureate diploma programme at the american international school riyadh.
              </p>
            </div>
          </article>
        </div>

        {/* 3. Tighter Four AP Exams Telemetry Scoreboard */}
        <div className="flex flex-col gap-4" style={{ contain: "layout style" }}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                loading="lazy"
                decoding="async"
                src="/images/logosicons/ap.png"
                alt=""
                width={40}
                height={40}
                className="size-9 rounded-[9px] bg-white p-1.5 object-contain shrink-0"
              />
              <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white">
                four ap exams
              </h3>
            </div>
            <span className="font-serif-body type-sm text-[#d4d0c7]">
              self-studied
            </span>
          </div>

          <dl className="flex flex-col divide-y divide-white/14 border-t border-b border-white/14">
            {AP_EXAMS.map((exam) => {
              const scoreNum = Number(exam.score);
              const shortName = exam.name.replace(/^ap /, "");
              return (
                <div
                  key={exam.name}
                  className="group py-3.5 sm:py-4 grid grid-cols-12 items-center gap-4 transition-transform duration-200 hover:translate-x-1.5"
                >
                  <dt className="col-span-7 sm:col-span-5 font-sans-display font-semibold text-[clamp(1.375rem,2vw,1.8rem)] leading-[1.15] tracking-[-0.03em] text-white">
                    {shortName}
                  </dt>

                  <div className="hidden sm:flex col-span-4 items-end gap-2 h-7" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((seg) => {
                      const lit = seg <= scoreNum;
                      return (
                        <span
                          key={seg}
                          data-ap-seg={lit ? "lit" : "dim"}
                          style={{ height: `${44 + seg * 11}%` }}
                          className={`flex-1 rounded-[4px] origin-bottom ${
                            lit ? "bg-[#efece4] group-hover:bg-white" : "bg-white/14"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <dd className="col-span-5 sm:col-span-3 flex items-baseline justify-end gap-1.5 tabular-nums-strict">
                    <span className="font-sans-display font-semibold text-[clamp(2rem,3.6vw,3rem)] leading-none tracking-[-0.04em] text-white">
                      {exam.score}
                    </span>
                    <span className="font-serif-body type-sm text-[#d4d0c7]">/ 5</span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        {/* 4. Tighter School Honours Typographic Rows */}
        <div className="flex flex-col divide-y divide-white/14">
          {HONOURS.map((h) => (
            <article
              key={h.id}
              id={h.id}
              data-honour-row
              className="group py-4 sm:py-5 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-2 lg:gap-8 items-baseline transition-transform duration-200 hover:translate-x-1"
            >
              <div className="lg:col-span-5 flex flex-col gap-0.5">
                <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white">
                  {h.title}
                </h3>
                <span className="font-sans-display type-sm text-[#d4d0c7] tabular-nums-strict">
                  {h.note}
                </span>
              </div>
              <p className="lg:col-span-7 font-serif-body type-body text-[#efece4] max-w-[56ch]">
                {h.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
