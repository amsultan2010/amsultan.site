import { useRef } from "react";
import { Glass } from "glisse";
import { BgField } from "@/components/BgField";
import { AP_EXAMS, HONOURS, PYTORCH_RECORD, SAT_RECORD } from "@/data/portfolio";
import { gsap, SplitText, useGSAP } from "@/lib/motion";

const RECORD_GLASS_STYLE = {
  borderRadius: 26,
  "--lg-glass-clear": "rgb(255 255 255 / 0.08)",
  "--lg-blur": "1.25px",
  "--lg-saturate": 1.85,
  "--lg-rim-shine": 1,
} as React.CSSProperties;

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
          const satScoreBlock = root.querySelector<HTMLElement>("[data-sat-num-wrap]");
          const satGauge = root.querySelector<SVGLineElement>("[data-sat-gauge]");
          const apScores = root.querySelectorAll<HTMLElement>("[data-ap-score]");
          const honourRows = root.querySelectorAll<HTMLElement>("[data-honour-row]");
          const bentoGrid = root.querySelector<HTMLElement>("[data-record-bento]");
          const bentoLeft = root.querySelectorAll<HTMLElement>("[data-bento-plane='near']");
          const bentoRight = root.querySelectorAll<HTMLElement>("[data-bento-plane='far']");
          let split: SplitText | null = null;

          if (heading) {
            split = SplitText.create(heading, { type: "words", mask: "words" });
            gsap.from(split.words, {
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

          // Synchronized SAT 1590 rolling counters + DrawSVG 99.4% hairline gauge + GPU scaleX bars
          const counters = { total: 1100, rw: 520, math: 520 };
          let lastTotal = -1;
          let lastRw = -1;
          let lastMath = -1;
          const satTl = gsap.timeline({
            scrollTrigger: { trigger: "#sat-score", start: "top 84%", once: true },
          });

          satTl.to(
            counters,
            {
              total: SAT_RECORD.total,
              rw: SAT_RECORD.readingWriting,
              math: SAT_RECORD.math,
              duration: 1.2,
              ease: "editorial",
              onUpdate: () => {
                const t = Math.round(counters.total);
                const r = Math.round(counters.rw);
                const m = Math.round(counters.math);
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
              { scaleX: SAT_RECORD.readingWriting / SAT_RECORD.maxSection, duration: 1.15, ease: "editorial" },
              0,
            );
          }
          if (mathBarRef.current) {
            satTl.fromTo(
              mathBarRef.current,
              { scaleX: 0 },
              { scaleX: SAT_RECORD.math / SAT_RECORD.maxSection, duration: 1.15, ease: "editorial" },
              0.08,
            );
          }

          // Subtle glass-engraved parallax on the oversized SAT 1590 display numeral
          if (satScoreBlock && desktop) {
            gsap.fromTo(
              satScoreBlock,
              { y: 16 },
              {
                y: -16,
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

          // Multi-plane bento depth parallax on desktop
          if (desktop && bentoGrid) {
            if (bentoLeft.length) {
              gsap.fromTo(
                bentoLeft,
                { y: 14 },
                {
                  y: -14,
                  ease: "none",
                  force3D: "auto",
                  scrollTrigger: {
                    trigger: bentoGrid,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }
            if (bentoRight.length) {
              gsap.fromTo(
                bentoRight,
                { y: 36 },
                {
                  y: -22,
                  ease: "none",
                  force3D: "auto",
                  scrollTrigger: {
                    trigger: bentoGrid,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }
          }

          // AP exam score counters + crisp scale pop (never from scale 0)
          if (apScores.length) {
            apScores.forEach((el, idx) => {
              const target = Number(el.dataset.apScore);
              if (!Number.isFinite(target)) return;
              const p = { v: 1 };
              gsap.fromTo(
                el,
                { scale: 0.9, opacity: 0.25 },
                {
                  scale: 1,
                  opacity: 1,
                  duration: 0.48,
                  delay: idx * 0.08,
                  ease: "editorial",
                  scrollTrigger: { trigger: el, start: "top 90%", once: true },
                },
              );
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

          // Honours staggered entrance
          if (honourRows.length) {
            gsap.from(honourRows, {
              y: 16,
              opacity: 0.25,
              duration: 0.54,
              stagger: 0.08,
              ease: "editorial",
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
      data-glisse-refraction="off"
      aria-labelledby="record-heading"
      className="relative obsidian-chapter text-[#efece4] rounded-[26px] mx-2 sm:mx-4 pt-7 pb-10 sm:pt-11 sm:pb-16 overflow-x-clip"
    >
      <BgField theme="dark" local />

      <div className="site-container flex flex-col gap-6 sm:gap-9">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="record-heading" data-record-heading className="section-heading text-[#efece4]">
            record
          </h2>
          <span data-record-rule className="section-rule bg-white/18" aria-hidden="true" />
        </div>

        {/* Row 1: SAT 1590 Flagship Showcase */}
        <article id="sat-score" className="relative">
          <Glass
            variant="clear"
            style={{
              ...RECORD_GLASS_STYLE,
              padding: "clamp(1.1rem, 3vw, 2.5rem)",
            }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-5 sm:gap-8 lg:gap-10">
              <div className="lg:col-span-6 flex flex-wrap lg:flex-col items-center lg:items-start justify-between gap-4 sm:gap-6">
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="inline-flex items-center rounded-[12px] bg-white px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)] shrink-0">
                    <img
                      loading="lazy"
                      src={SAT_RECORD.logo}
                      alt={SAT_RECORD.logoAlt}
                      width={120}
                      height={48}
                      className="h-7 sm:h-10 w-auto object-contain"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-sans-display font-semibold text-[1.28rem] sm:text-[1.6rem] tracking-[-0.025em] text-white leading-tight">
                      sat score
                    </h3>
                    <span className="font-serif-body text-[0.98rem] sm:text-[1.12rem] text-[#efece4]/78">
                      {SAT_RECORD.percentile}
                    </span>
                  </div>
                </div>

                <div data-sat-num-wrap className="flex flex-col gap-2.5 shrink-0">
                  <div className="flex items-baseline gap-2 sm:gap-3">
                    <span
                      ref={satNumRef}
                      style={{ contain: "layout style" }}
                      className="font-sans-display font-semibold tabular-nums-strict text-[clamp(3rem,9vw,6.2rem)] leading-[0.88] tracking-[-0.05em] text-white"
                    >
                      {SAT_RECORD.total}
                    </span>
                    <span className="font-serif-display font-light tabular-nums-strict text-[clamp(1.25rem,2.8vw,2.25rem)] text-[#efece4]/58">
                      / {SAT_RECORD.maxTotal}
                    </span>
                  </div>
                  {/* Precision DrawSVG 99.4% composite hairline gauge */}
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
                      stroke="rgba(239,236,228,0.16)"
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
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5 lg:gap-7 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/14 lg:pl-10 lg:border-l lg:border-white/14">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="font-sans-display font-medium text-[0.94rem] sm:text-[1.24rem] text-[#efece4]">
                      reading &amp; writing
                    </span>
                    <div className="flex items-baseline gap-1 tabular-nums-strict shrink-0">
                      <span
                        ref={rwNumRef}
                        style={{ contain: "layout style" }}
                        className="font-sans-display font-semibold text-[1.25rem] sm:text-[2rem] leading-none text-white"
                      >
                        {SAT_RECORD.readingWriting}
                      </span>
                      <span className="font-serif-body text-[0.86rem] sm:text-[1.08rem] text-[#efece4]/62">/ 800</span>
                    </div>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="sat reading and writing score 800 out of 800"
                    aria-valuemin={0}
                    aria-valuemax={SAT_RECORD.maxSection}
                    aria-valuenow={SAT_RECORD.readingWriting}
                    className="h-[5px] sm:h-[6px] w-full rounded-full bg-white/14 overflow-hidden"
                  >
                    <span
                      ref={rwBarRef}
                      className="block size-full rounded-full bg-[#efece4] origin-left"
                      style={{ transform: `scaleX(${SAT_RECORD.readingWriting / SAT_RECORD.maxSection})` }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className="font-sans-display font-medium text-[0.94rem] sm:text-[1.24rem] text-[#efece4]">
                      math
                    </span>
                    <div className="flex items-baseline gap-1 tabular-nums-strict shrink-0">
                      <span
                        ref={mathNumRef}
                        style={{ contain: "layout style" }}
                        className="font-sans-display font-semibold text-[1.25rem] sm:text-[2rem] leading-none text-white"
                      >
                        {SAT_RECORD.math}
                      </span>
                      <span className="font-serif-body text-[0.86rem] sm:text-[1.08rem] text-[#efece4]/62">/ 800</span>
                    </div>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="sat math score 790 out of 800"
                    aria-valuemin={0}
                    aria-valuemax={SAT_RECORD.maxSection}
                    aria-valuenow={SAT_RECORD.math}
                    className="h-[5px] sm:h-[6px] w-full rounded-full bg-white/14 overflow-hidden"
                  >
                    <span
                      ref={mathBarRef}
                      className="block size-full rounded-full bg-[#efece4] origin-left"
                      style={{ transform: `scaleX(${SAT_RECORD.math / SAT_RECORD.maxSection})` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Glass>
        </article>

        {/* Row 2 & 3: Frosted Liquid Glass bento on mobile and desktop (7/5 + 5/7 on desktop) */}
        <div
          data-record-bento
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-stretch"
        >
          {/* PyTorch / ML Spotlight (7 cols) */}
          <div data-bento-plane="near" className="lg:col-span-7 flex">
            <Glass
              id="pytorch"
              variant="clear"
              style={RECORD_GLASS_STYLE}
              className="w-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-4 lg:gap-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-sans-display font-semibold text-[1.24rem] sm:text-[1.68rem] tracking-[-0.025em] text-white leading-tight">
                    {PYTORCH_RECORD.title}
                  </h3>
                  <span className="font-serif-body text-[0.94rem] sm:text-[1.1rem] text-[#efece4]/74 block mt-0.5 sm:mt-1">
                    {PYTORCH_RECORD.sub}
                  </span>
                </div>
                <img
                  loading="lazy"
                  src={PYTORCH_RECORD.logo}
                  alt={PYTORCH_RECORD.logoAlt}
                  width={56}
                  height={56}
                  className="size-11 sm:size-14 rounded-[12px] bg-white p-1.5 sm:p-2 object-contain shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.28)]"
                />
              </div>

              <p className="font-serif-body font-light text-[1rem] sm:text-[1.24rem] leading-[1.48] sm:leading-[1.52] text-[#efece4]/90 text-pretty">
                {PYTORCH_RECORD.desc}
              </p>
            </Glass>
          </div>

          {/* Full IB Diploma (5 cols) */}
          <div data-bento-plane="far" className="lg:col-span-5 flex">
            <Glass
              id="ib"
              variant="clear"
              style={RECORD_GLASS_STYLE}
              className="w-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-4 lg:gap-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-sans-display font-semibold text-[1.24rem] sm:text-[1.68rem] tracking-[-0.025em] text-white leading-tight">
                    full ib diploma
                  </h3>
                  <span className="font-serif-body text-[0.94rem] sm:text-[1.1rem] text-[#efece4]/74 block mt-0.5 sm:mt-1">
                    ais-r · class of &apos;28
                  </span>
                </div>
                <img
                  loading="lazy"
                  src="/images/logosicons/ib.png"
                  alt=""
                  width={56}
                  height={56}
                  className="size-11 sm:size-14 rounded-[12px] bg-white p-1.5 sm:p-2 object-contain shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.28)]"
                />
              </div>

              <p className="font-serif-body font-light text-[1rem] sm:text-[1.18rem] leading-[1.48] sm:leading-[1.52] text-[#efece4]/88 text-pretty">
                enrolled in the full international baccalaureate diploma programme at the american international school riyadh.
              </p>
            </Glass>
          </div>

          {/* Four AP Exams (5 cols) — single-column rows so course and score always sit on one line */}
          <div data-bento-plane="near" className="lg:col-span-5 flex">
            <Glass
              variant="clear"
              style={RECORD_GLASS_STYLE}
              className="w-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-4 lg:gap-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-sans-display font-semibold text-[1.24rem] sm:text-[1.68rem] tracking-[-0.025em] text-white leading-tight">
                    four ap exams
                  </h3>
                  <span className="font-serif-body text-[0.94rem] sm:text-[1.1rem] text-[#efece4]/74 block mt-0.5 sm:mt-1">
                    self-studied
                  </span>
                </div>
                <img
                  loading="lazy"
                  src="/images/logosicons/ap.png"
                  alt=""
                  width={56}
                  height={56}
                  className="size-11 sm:size-14 rounded-[12px] bg-white p-1.5 sm:p-2 object-contain shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.28)]"
                />
              </div>

              <dl className="flex flex-col divide-y divide-white/12">
                {AP_EXAMS.map((exam) => (
                  <div
                    key={exam.name}
                    className="flex items-center justify-between gap-3 py-2.5 sm:py-3 first:pt-0 last:pb-0"
                  >
                    <dt className="font-serif-body font-light text-[0.98rem] sm:text-[1.16rem] leading-snug text-[#efece4]/92 min-w-0">
                      {exam.name.replace(/^ap /, "")}
                    </dt>
                    <dd
                      data-ap-score={exam.score}
                      style={{ contain: "layout style" }}
                      className="inline-flex items-center justify-center min-w-[2rem] h-[2rem] sm:min-w-[2.35rem] sm:h-[2.35rem] rounded-full bg-white/10 border border-white/16 font-sans-display font-semibold text-[1.05rem] sm:text-[1.32rem] tabular-nums-strict text-white shrink-0"
                    >
                      {exam.score}
                    </dd>
                  </div>
                ))}
              </dl>
            </Glass>
          </div>

          {/* School Honours & Distinctions (7 cols) */}
          <div data-bento-plane="far" className="lg:col-span-7 flex">
            <Glass
              variant="clear"
              style={RECORD_GLASS_STYLE}
              className="w-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between divide-y divide-white/14"
            >
              {HONOURS.map((h) => (
                <article
                  key={h.id}
                  id={h.id}
                  data-honour-row
                  className="py-3.5 sm:py-5 first:pt-0 last:pb-0 flex flex-col gap-1 sm:gap-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <h3 className="font-sans-display font-semibold text-[1.12rem] sm:text-[1.45rem] tracking-[-0.02em] text-white leading-snug">
                      {h.title}
                    </h3>
                    <span className="font-sans-display text-[0.86rem] sm:text-[1.04rem] text-[#efece4]/72 tabular-nums-strict">
                      {h.note}
                    </span>
                  </div>
                  <p className="font-serif-body font-light text-[0.96rem] sm:text-[1.14rem] leading-[1.46] sm:leading-[1.5] text-[#efece4]/86">
                    {h.desc}
                  </p>
                </article>
              ))}
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}
